import test from "node:test";
import assert from "node:assert/strict";
import {defaultData,defaultSettings,migrate,verifiedChat} from "../src/core/settings-schema.js";
import {createSettingsStore,SETTINGS_KEY,MIGRATION_KEY,MIGRATION_V2_KEY} from "../src/services/settings-store.js";
import {createHandler} from "../src/services/messaging.js";
const clone=x=>structuredClone(x);
const A={provider:"chatgpt",conversationId:"00000000-0000-0000-0000-000000000001",verified:true};
const B={...A,conversationId:"00000000-0000-0000-0000-000000000002"};
const ak=verifiedChat(A),bk=verifiedChat(B);
function fixture(initial={}){
  const map=clone(initial);let failWrite=null;
  const area={async get(k){return Object.hasOwn(map,k)?{[k]:clone(map[k])}:{}},async set(values){for(const [k,v] of Object.entries(values)){if(failWrite===k){failWrite=null;throw Error("quota or interruption")}map[k]=clone(v)}}};
  let token=0;
  return {map,area,open:()=>createSettingsStore(area,{makeToken:()=>String(++token)}),failNext:k=>{failWrite=k}};
}
function legacyData(){const d=defaultData();delete d.preferences.defaults.rollover;return d}
const withLimit=n=>({...defaultSettings(),turnLimit:n});
test("T03-01 defaults and numeric boundaries without clipping",async()=>{
  const f=fixture(),s=f.open();assert.equal((await s.read()).data.preferences.defaults.turnLimit,20);
  for(const n of [1,49,50,51,1000,Number.MAX_SAFE_INTEGER]){await s.saveChat(A,withLimit(n),false);assert.equal((await s.read()).data.chats[ak].settings.turnLimit,n)}
  for(const n of [0,-1,1.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1,"50"])await assert.rejects(s.saveChat(A,withLimit(n),false),/INVALID_NUMBER/);
  assert.equal((await s.read()).data.chats[ak].settings.turnLimit,Number.MAX_SAFE_INTEGER);
});
test("T03-02 concurrent writes, isolated chat, reject unverified and failed save",async()=>{
  const f=fixture(),s=f.open();
  await Promise.all([s.saveChat(A,withLimit(51),true),s.saveChat(B,withLimit(1000),false)]);
  const before=await s.read();assert.equal(before.data.chats[ak].settings.turnLimit,51);assert.equal(before.data.chats[bk].settings.turnLimit,1000);
  await assert.rejects(s.saveChat({...A,verified:false},withLimit(3),false),/UNVERIFIED_CHAT/);
  await assert.rejects(s.saveChat({tabId:1},withLimit(3),false));
  f.failNext(SETTINGS_KEY);await assert.rejects(s.saveChat(A,withLimit(60),false));assert.deepEqual(await s.read(),before);
});
test("T03-03 restart recovers preferences, commands and safe checkpoint only",async()=>{
  const f=fixture(),s=f.open();const prefs={...defaultData().preferences,language:"en",theme:"dark",fontScale:1.4,compact:true};
  await s.savePreferences(prefs);await s.saveChat(A,withLimit(100),true);
  await s.saveCommandData({commands:{"custom-one":{name:"Özel",text:"  Komut\n"}},favoriteCommands:["custom-one"],recentCommands:["OP-01"]});
  await s.saveCheckpoint(A,87,withLimit(100));const n=f.open(),d=(await n.read()).data;
  assert.deepEqual(d.preferences,prefs);assert.equal(d.chats[ak].favorite,true);assert.equal(d.commands["custom-one"].text,"  Komut\n");
  assert.deepEqual(await n.recover(A),{status:"USER_RESUME_REQUIRED",count:87,settings:withLimit(100)});
  assert.equal((await n.recover(B)).status,"NONE");
  assert.ok(!JSON.stringify(d).includes("sendPermission"));
  f.map[SETTINGS_KEY].data.checkpoints[ak].chatKey=bk;
  assert.equal((await n.recover(A)).status,"INTERVENTION_REQUIRED");
  f.map[SETTINGS_KEY].data.checkpoints[ak].chatKey=ak;f.map[SETTINGS_KEY].data.checkpoints[ak].count=101;
  assert.equal((await n.recover(A)).status,"INTERVENTION_REQUIRED");
});
test("T03-04 migration is repeatable, verified backup survives interruption, future rejects",async()=>{
  const d=legacyData();delete d.preferences.compact;const old={schemaVersion:1,revision:2,data:d};
  const f=fixture({[SETTINGS_KEY]:old});f.failNext(SETTINGS_KEY);
  await assert.rejects(f.open().read());assert.deepEqual(f.map[SETTINGS_KEY],old);assert.deepEqual(f.map[MIGRATION_KEY],old);
  const migrated=await f.open().read();assert.deepEqual(migrated,migrate(old));assert.deepEqual(await f.open().read(),migrated);
  f.map[SETTINGS_KEY]={...migrated,schemaVersion:99};await assert.rejects(f.open().read(),/UNSUPPORTED_SCHEMA/);assert.equal(f.map[SETTINGS_KEY].schemaVersion,99);
});
test("T03-05 copy/reset affects only selected settings, not checkpoints or favorites",async()=>{
  const f=fixture(),s=f.open();await s.saveChat(A,withLimit(100),true);await s.saveChat(B,withLimit(25),false);await s.saveCheckpoint(B,10,withLimit(25));
  await s.copySettings(A,[B]);let d=(await s.read()).data;
  assert.equal(d.chats[bk].settings.turnLimit,100);assert.equal(d.chats[bk].favorite,false);assert.equal(d.checkpoints[bk].settings.turnLimit,25);
  await s.resetChat(B);d=(await s.read()).data;assert.equal(d.chats[bk].settings.turnLimit,20);assert.equal(d.chats[ak].settings.turnLimit,100);assert.equal(d.checkpoints[bk].count,10);
  await assert.rejects(s.copySettings(A,[B,B]),/DUPLICATE_TARGET/);
});
test("T03-06 backup roundtrip, explicit confirmation, collision summary, stale and malicious imports",async()=>{
  const f=fixture(),s=f.open();await s.saveChat(A,withLimit(100),true);await s.saveCheckpoint(A,4,withLimit(100));
  const exported=await s.exportBackup();assert.ok(!exported.includes("checkpoints"));
  const other=fixture(),o=other.open();const preview=await o.prepareImport(exported);
  await assert.rejects(o.applyImport(preview.token,false),/IMPORT_CONFIRMATION_REQUIRED/);
  await o.applyImport(preview.token,true);assert.equal(await o.exportBackup(),exported);
  const p=await s.prepareImport(exported);assert.equal(p.summary.overlappingChats,1);await s.saveChat(B,withLimit(70),false);
  await assert.rejects(s.applyImport(p.token,true),/IMPORT_CONFIRMATION_REQUIRED|IMPORT_STALE/);
  const p2=await s.prepareImport(exported);await s.applyImport(p2.token,true);assert.equal((await s.recover(A)).count,4);
  const before=await s.read();
  for(const bad of ["{","x".repeat(524289),exported.replace('"version":2','"version":99'),exported.replace('"commands":{}','"commands":{"__proto__":{}}'),exported.replace('"commands":{}','"commands":{},"sendPermission":true')])await assert.rejects(s.prepareImport(bad));
  assert.deepEqual(await s.read(),before);
});
test("T03 integration: authorized popup storage messaging, no provider/checkpoint mutation",async()=>{
  const f=fixture(),s=f.open(),url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url};
  const h=createHandler({storage:{read:async()=>undefined},provider:()=>({}),extensionId:"test",allowedUrls:[url],settingsStore:s});
  const send=(type,extra={},who=sender)=>h({version:1,type,...extra},who);
  assert.equal((await send("ui.settings.read")).data.defaults.turnLimit,20);
  const prefs={...defaultData().preferences,defaults:withLimit(100)};
  assert.equal((await send("ui.settings.save",{preferences:prefs})).ok,true);
  assert.equal((await send("ui.settings.save",{preferences:{...prefs,defaults:withLimit(-1)}})).error,"INVALID_NUMBER");
  assert.equal((await send("ui.settings.read",{}, {...sender,id:"foreign"})).error,"UNAUTHORIZED");
  assert.equal((await send("provider.complete")).error,"INVALID_REQUEST");
  assert.equal((await send("ui.checkpoint.save")).error,"INVALID_REQUEST");
  const b=(await send("ui.backup.export")).data,pr=(await send("ui.backup.preview",{text:b})).data;
  assert.equal((await send("ui.backup.apply",{token:pr.token,confirmed:false})).ok,false);
  assert.equal((await send("ui.backup.apply",{token:pr.token,confirmed:true})).ok,true);
  assert.equal((await f.open().read()).data.preferences.defaults.turnLimit,100);
});

test("T03 storage: property order, ambiguous completion and damaged write recovery",async()=>{
  const f=fixture(),s=f.open();await s.saveChat(A,withLimit(80),true);
  const reordered={async get(k){const r=await f.area.get(k);const reverse=v=>Array.isArray(v)?v.map(reverse):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).reverse().map(([k,x])=>[k,reverse(x)])):v;return reverse(r)},set:v=>f.area.set(v)};
  await createSettingsStore(reordered).saveChat(B,withLimit(90),false);
  const before=await s.read();
  let mode="corrupt";
  const faulty={get:k=>f.area.get(k),async set(v){
    if(mode==="corrupt"){mode="normal";await f.area.set({[SETTINGS_KEY]:{broken:true}});return}
    if(mode==="committed"){mode="normal";await f.area.set(v);throw Error("ack lost")}
    if(mode==="future"){mode="normal";await f.area.set({[SETTINGS_KEY]:{schemaVersion:99}});return}
    await f.area.set(v)
  }};
  const n=createSettingsStore(faulty);
  await assert.rejects(n.saveChat(A,withLimit(81),false),/WRITE_UNVERIFIED/);
  assert.deepEqual(await s.read(),before);
  mode="committed";assert.equal((await n.saveChat(A,withLimit(82),true)).data.chats[ak].settings.turnLimit,82);
  mode="future";await assert.rejects(n.saveChat(A,withLimit(83),true),/WRITE_CONFLICT/);
  assert.equal(f.map[SETTINGS_KEY].schemaVersion,99);
});

test("T03 migration does not overwrite a newer schema on ambiguous write",async()=>{
  const data=legacyData();delete data.preferences.compact;
  const old={schemaVersion:1,revision:7,data},f=fixture({[SETTINGS_KEY]:old});
  const newer={schemaVersion:99,revision:8,data:{}};
  const area={get:k=>f.area.get(k),async set(values){
    if(Object.hasOwn(values,SETTINGS_KEY)){await f.area.set({[SETTINGS_KEY]:newer});return}
    await f.area.set(values)
  }};
  await assert.rejects(createSettingsStore(area).read(),/WRITE_CONFLICT/);
  assert.deepEqual(f.map[SETTINGS_KEY],newer);assert.deepEqual(f.map[MIGRATION_KEY],old);
});

test("R07 v2 migration preserves old v1 backup, exact snapshot, pending and legacy records",async()=>{
 const d=legacyData(),oldSettings={...d.preferences.defaults,turnLimit:100};
 d.chats[ak]={settings:oldSettings,favorite:true};
 d.checkpoints[ak]={chatKey:ak,count:17,settings:oldSettings,session:{id:"master-a",text:"Original",phase:"AWAITING_EVIDENCE",reason:"NONE",pending:"op-a"}};
 d.checkpoints[bk]={chatKey:bk,count:3,settings:oldSettings};
 const old={schemaVersion:2,revision:9,data:d},prior={schemaVersion:1,revision:1,data:{}};
 const f=fixture({[SETTINGS_KEY]:old,[MIGRATION_KEY]:prior});f.failNext(SETTINGS_KEY);
 await assert.rejects(f.open().read());assert.deepEqual(f.map[SETTINGS_KEY],old);assert.deepEqual(f.map[MIGRATION_V2_KEY],old);assert.deepEqual(f.map[MIGRATION_KEY],prior);
 const n=f.open(),m=await n.read(),a=m.data.checkpoints[ak];assert.equal(m.schemaVersion,3);assert.equal(m.revision,9);
 assert.equal(a.count,17);assert.equal(a.session.id,"master-a");assert.equal(a.session.pending,"op-a");assert.equal(a.session.text,"Original");
 assert.deepEqual(a.segment,{index:1,startCount:0,activeMs:0});assert.equal(a.settings.rollover.enabled,false);assert.equal(m.data.checkpoints[bk].count,3);assert.equal(m.data.checkpoints[bk].session,undefined);
 assert.deepEqual(await n.read(),m);
});
test("R07 backups only copy policy, legacy v1 import defaults safely and current v2 is strict",async()=>{
 const f=fixture(),s=f.open(),policy={...defaultSettings().rollover,enabled:true,turns:true,turnInterval:7};
 await s.saveChat(A,{...defaultSettings(),rollover:policy},true);
 await s.copySettings(A,[B]);assert.deepEqual((await s.read()).data.chats[bk].settings.rollover,policy);
 await s.saveCheckpoint(A,3,withLimit(10));const text=await s.exportBackup(),b=JSON.parse(text);assert.equal(b.version,2);
 assert.ok(!text.includes("checkpoints")&&!text.includes("segment"));
 const old=legacyData();delete old.checkpoints;const p=await s.prepareImport(JSON.stringify({format:"orkestron-lite-settings",version:1,data:old}));
 await s.applyImport(p.token,true);assert.equal((await s.read()).data.preferences.defaults.rollover.enabled,false);assert.equal((await s.recover(A)).count,3);
 delete b.data.preferences.defaults.rollover;await assert.rejects(s.prepareImport(JSON.stringify(b)),/INVALID_RECORD/);
});

test("R07 policy copy/reset/import preserves active master snapshot, cannot overwrite it with legacy checkpoint",async()=>{
 const f=fixture(),s=f.open(),snap=withLimit(50);
 await s.saveChat(A,{...snap,rollover:{...snap.rollover,enabled:true,turns:true,turnInterval:5}},true);
 await s.updateSessionState(d=>({...d,checkpoints:{...d.checkpoints,[bk]:{chatKey:bk,count:11,settings:snap,session:{id:"master-b",text:"Original",phase:"PAUSED",reason:"NONE",pending:null},segment:{index:2,startCount:10,activeMs:1000}}}}));
 const before=structuredClone((await s.read()).data.checkpoints[bk]);
 await s.copySettings(A,[B]);assert.equal((await s.read()).data.chats[bk].settings.rollover.enabled,true);
 await s.resetChat(B);assert.deepEqual((await s.read()).data.checkpoints[bk],before);
 const b=await s.exportBackup();assert.ok(!b.includes("master-b")&&!b.includes("startCount"));
 const pr=await s.prepareImport(b);await s.applyImport(pr.token,true);assert.deepEqual((await s.read()).data.checkpoints[bk],before);
 await assert.rejects(s.saveCheckpoint(B,0,snap),/SESSION_EXISTS/);
 await assert.rejects(s.updateSessionState(d=>({...d,checkpoints:{...d.checkpoints,[ak]:{...before,chatKey:ak}}})),/SESSION_IDENTITY_CONFLICT/);
 assert.deepEqual((await s.read()).data.checkpoints[bk],before);
});

test("T10 cross-key checkpoint stays review-only and valid unrelated records remain recoverable",async()=>{
 const f=fixture(),s=f.open();await s.saveCheckpoint(A,1,withLimit(10));await s.saveCheckpoint(B,2,withLimit(10));
 f.map[SETTINGS_KEY].data.checkpoints[ak].chatKey=bk;
 assert.deepEqual(await s.recover(A),{status:"INTERVENTION_REQUIRED"});
 assert.equal((await s.recover(B)).count,2);
});
