import test from "node:test";
import assert from "node:assert/strict";
import {parseConversation,tabMetadata,createTabAdapter,HOSTS} from "../src/adapters/chatgpt/tabs.js";
import {createChatTargets} from "../src/services/chat-targets.js";
import {createSettingsStore} from "../src/services/settings-store.js";
import {createSessions} from "../src/services/sessions.js";
import {createCommandLibrary} from "../src/services/command-library.js";
import {createHandler} from "../src/services/messaging.js";
import {defaultSettings} from "../src/core/settings-schema.js";
const A="00000000-0000-0000-0000-000000000001",B="00000000-0000-0000-0000-000000000002";
const ak="chatgpt:"+A,bk="chatgpt:"+B;
const normal=id=>"https://chatgpt.com/c/"+id,project=id=>"https://chatgpt.com/g/g-p-example/c/"+id;
const tab=(id,url,title="Same title")=>({id,windowId:1,url,title,active:false});
function fixture(){
 const rows=new Map([[1,tab(1,normal(A))],[2,tab(2,project(B))],[3,tab(3,normal(A))],[4,tab(4,"https://chatgpt.com/")],[5,tab(5,"https://example.com/")]]);
 let allowed=true,broken=false,focuses=0,id=0,query=0;
 const tabs={async query(q){assert.deepEqual(q.url,[...HOSTS]);query++;if(broken)throw Error("browser unavailable");return [...rows.values()]},async get(i){if(!rows.has(i))throw Error("closed");return rows.get(i)},async update(i,v){assert.deepEqual(v,{active:true});rows.get(i).active=true;return rows.get(i)}};
 const windows={async update(i,v){assert.deepEqual(v,{focused:true});focuses++}};
 const adapter=createTabAdapter({tabs,windows,permissions:{async contains(x){assert.deepEqual(x.origins,[...HOSTS]);return allowed}}});
 const data={},area={async get(k){return Object.hasOwn(data,k)?{[k]:structuredClone(data[k])}:{}},async set(v){Object.assign(data,structuredClone(v))}};
 const store=createSettingsStore(area),sessions=createSessions(store,{makeId:()=>String(++id)}),library=createCommandLibrary(store);
 const targets=createChatTargets({adapter,store,sessions,library});
 async function start(tabId=1,key=ak){const p=await targets.preview(tabId,key,"tr","continue");return targets.start(tabId,key,{expectedText:p.text,revision:p.revision,confirmed:true,language:"tr",variant:"continue"})}
 return {rows,adapter,targets,store,sessions,library,start,deny:()=>{allowed=false},breakQuery:()=>{broken=true},focuses:()=>focuses,query:()=>query};
}
test("T07-01 strict normal/project URL identity; unknown, shared, foreign and pending are excluded",()=>{
 assert.equal(parseConversation(normal(A)).conversationId,A);
 assert.equal(parseConversation(project(B)).conversationId,B);
 assert.equal(parseConversation("https://chat.openai.com/c/"+A+"?x=private").conversationId,A);
 for(const raw of ["http://chatgpt.com/c/"+A,"https://chatgpt.com.evil/c/"+A,"https://chatgpt.com:444/c/"+A,"https://user@chatgpt.com/c/"+A,"https://chatgpt.com/share/"+A,"https://chatgpt.com/c/not-a-uuid","https://chatgpt.com/g/g-other/c/"+A,"https://chatgpt.com/c/"+A+"/extra"])assert.equal(parseConversation(raw),null);
 assert.equal(tabMetadata({...tab(1,normal(A)),incognito:true}),null);
 assert.equal(tabMetadata({...tab(1,normal(A)),pendingUrl:normal(B)}).status,"UNKNOWN_STATE");
 assert.equal(tabMetadata({...tab(1,normal(A)),discarded:true}).identity,null);
});
test("T07 discovery retains independent views and titles, rejects wrong or closed target",async()=>{
 const f=fixture();let view=await f.targets.list();
 assert.deepEqual(view.rows.map(x=>x.tabId),[1,2,3,4]);assert.equal(view.rows[0].chatKey,ak);assert.equal(view.rows[1].chatKey,bk);assert.equal(view.rows[2].chatKey,ak);assert.equal(view.rows[3].chatKey,null);
 assert.ok(view.rows.every(x=>!Object.hasOwn(x,"identity")&&!Object.hasOwn(x,"url")));
 f.rows.get(1).title="Renamed";view=await f.targets.list();assert.equal(view.rows[0].title,"Renamed");
 await assert.rejects(f.targets.preview(1,bk,"tr","continue"),/IDENTITY_CHANGED/);
 await assert.rejects(f.targets.focus(4,ak),/UNKNOWN_STATE/);
 f.rows.delete(1);await assert.rejects(f.targets.focus(1,ak),/TAB_CLOSED/);
 assert.equal(f.focuses(),0);
});
test("T07-02 explicit local preparation and focus; no delivery or count",async()=>{
 const f=fixture(),p=await f.targets.preview(1,ak,"tr","continue");
 await assert.rejects(f.targets.start(1,ak,{expectedText:p.text+" ",revision:p.revision,confirmed:true,language:"tr"}),/PREVIEW_MISMATCH/);
 const a=await f.start();assert.equal(a.text,p.text);
 await assert.rejects(f.targets.prepare(1,ak,a.id,false),/SESSION_CONFIRMATION_REQUIRED/);
 const prepared=await f.targets.prepare(1,ak,a.id,true);assert.equal(prepared.text,p.text);assert.equal(prepared.delivery,"NOT_SENT");assert.equal(prepared.count,0);
 assert.equal((await f.targets.focus(1,ak)).status,"TAB_ACTIVATED");assert.equal(f.focuses(),1);
 assert.equal((await f.sessions.list())[0].count,0);
 await f.targets.change(1,ak,a.id,"pause",false);await f.targets.change(3,ak,a.id,"resume",true);
 await f.targets.change(1,ak,a.id,"stop",false);
 assert.equal((await f.sessions.list())[0].phase,"STOPPED");
});
test("T07 metadata reconciliation: duplicate survives close, changed identity fails closed",async()=>{
 const f=fixture();await f.targets.list();const a=await f.start(),b=await f.start(2,bk);
 f.rows.delete(1);await f.targets.onTabChanged(1);
 assert.equal((await f.sessions.status({provider:"chatgpt",conversationId:A,verified:true},a.id)).phase,"READY");
 f.rows.set(3,tab(3,normal(B)));await f.targets.onTabChanged(3,{url:normal(B)});
 const state=await f.sessions.list();assert.equal(state.find(x=>x.id===a.id).reason,"IDENTITY_CHANGED");assert.equal(state.find(x=>x.id===b.id).phase,"READY");
 await assert.rejects(f.targets.prepare(3,ak,a.id,true),/IDENTITY_CHANGED/);
});
test("T07-05 permissions, connection, unknown provider state and supported-mode blocking",async()=>{
 const f=fixture();const a=await f.start();f.deny();
 await assert.rejects(f.targets.list(),/PERMISSION_DENIED/);
 assert.equal((await f.sessions.list()).find(x=>x.id===a.id).reason,"CONNECTION_LOST");
 const g=fixture();await g.start();g.breakQuery();await assert.rejects(g.targets.list(),/CONNECTION_LOST/);
 const h=fixture();await h.targets.save(1,ak,{...defaultSettings(),mode:"auto"},false);
 await assert.rejects(h.start(),/MODE_BLOCKED/);
 const view=await h.targets.list();assert.equal(view.capabilities.providerState,"UNKNOWN");assert.equal(view.capabilities.automatic,"BLOCKED");assert.equal(view.capabilities.confirmed,"BLOCKED");
});
test("T07 integration: scoped message routes, selected copy/reset and no forged completion",async()=>{
 const f=fixture(),url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url};
 const h=createHandler({storage:{read:async()=>undefined},provider:()=>({}),extensionId:"test",allowedUrls:[url],settingsStore:f.store,commandLibrary:f.library,sessions:f.sessions,chatTargets:f.targets});
 const send=(type,extra={},who=sender)=>h({version:1,type,...extra},who);
 assert.equal((await send("ui.targets.list")).ok,true);
 assert.equal((await send("ui.targets.save",{tabId:1,chatKey:ak,settings:{...defaultSettings(),turnLimit:80},favorite:true})).ok,true);
 assert.equal((await send("ui.targets.copySettings",{source:{tabId:1,chatKey:ak},targets:[{tabId:2,chatKey:bk}]})).ok,true);
 assert.equal((await send("ui.targets.list")).data.rows.find(x=>x.tabId===2).settings.turnLimit,80);
 assert.equal((await send("ui.targets.reset",{tabId:2,chatKey:bk})).ok,true);
 assert.equal((await send("ui.targets.list")).data.rows.find(x=>x.tabId===2).settings.turnLimit,20);
 assert.equal((await send("ui.targets.focus",{tabId:1,chatKey:ak},{...sender,id:"foreign"})).error,"UNAUTHORIZED");
 assert.equal((await send("provider.complete",{verified:true})).error,"INVALID_REQUEST");
 assert.equal((await send("ui.targets.prepare",{tabId:1,chatKey:ak,id:"x",confirmed:true,send:true})).error,"INVALID_REQUEST");
});

test("T07 direct target registration and pending navigation fail closed without initial listing",async()=>{
 const f=fixture(),a=await f.start(2,bk);
 f.rows.delete(2);await f.targets.onTabChanged(2);
 assert.equal((await f.sessions.list()).find(x=>x.id===a.id).reason,"TAB_CLOSED");
 const g=fixture(),b=await g.start(2,bk);
 g.rows.get(2).pendingUrl=normal(A);await g.targets.onTabChanged(2,{pendingUrl:normal(A)});
 assert.equal((await g.sessions.list()).find(x=>x.id===b.id).reason,"UNKNOWN_STATE");
 await assert.rejects(g.targets.prepare(2,bk,b.id,true),/UNKNOWN_STATE/);
});

test("T08 checked settings and batch preview snapshots reject stale edits independently",async()=>{
 const f=fixture(),a=await f.targets.preview(1,ak,"tr","continue"),b=await f.targets.preview(2,bk,"tr","continue");
 const item=(p)=>({tabId:p.tabId,chatKey:p.chatKey,config:{expectedText:p.text,expectedSettings:p.settings,confirmed:true,language:"tr",variant:"continue"}});
 await f.targets.save(2,bk,{...defaultSettings(),turnLimit:99},false);
 await assert.rejects(f.targets.save(1,ak,defaultSettings(),false,a.revision),/COMMAND_STALE/);
 const r=await f.targets.batchStart([item(a),item(b)]);assert.equal(r[0].ok,true);assert.equal(r[1].error,"PREVIEW_MISMATCH");
 const state=await f.sessions.list();assert.equal(state.length,1);assert.equal(state[0].chatKey,ak);
});
test("T08 emergency cancels queued batch starts before any new session",async()=>{
 const f=fixture(),a=await f.targets.preview(1,ak,"tr","continue"),b=await f.targets.preview(2,bk,"tr","continue");
 const item=(p)=>({tabId:p.tabId,chatKey:p.chatKey,config:{expectedText:p.text,expectedSettings:p.settings,confirmed:true,language:"tr",variant:"continue"}});
 const pending=f.targets.batchStart([item(a),item(b)]),stop=f.targets.emergencyStop();
 const r=await pending;await stop;
 assert.ok(r.every(x=>!x.ok&&x.error==="SESSION_HALTED"));
 assert.equal((await f.sessions.list()).length,0);
});

test("T08 reviewed settings copy rejects changed source and preserves destination",async()=>{
 const f=fixture(),p=await f.targets.preview(1,ak,"tr","continue");
 await f.targets.save(1,ak,{...defaultSettings(),turnLimit:85},false);
 await assert.rejects(f.targets.copySettings({tabId:1,chatKey:ak},[{tabId:2,chatKey:bk}],p.settings),/PREVIEW_MISMATCH/);
 assert.equal((await f.targets.list()).rows.find(r=>r.chatKey===bk).settings.turnLimit,20);
 const fresh=await f.targets.preview(1,ak,"tr","continue");
 await f.targets.copySettings({tabId:1,chatKey:ak},[{tabId:2,chatKey:bk}],fresh.settings);
 assert.equal((await f.targets.list()).rows.find(r=>r.chatKey===bk).settings.turnLimit,85);
});

test("T10 emergency cancels queued resume and preparation",async()=>{
 const f=fixture(),a=await f.start(1,ak),b=await f.start(2,bk);
 await f.targets.change(2,bk,b.id,"pause",false);
 const queued=f.targets.prepare(1,ak,a.id,true),resume=f.targets.change(2,bk,b.id,"resume",true),stop=f.targets.emergencyStop();
 const results=await Promise.allSettled([queued,resume,stop]);
 assert.equal(results[0].reason.message,"SESSION_HALTED");assert.equal(results[1].reason.message,"SESSION_HALTED");
 assert.equal(results[2].status,"fulfilled");assert.ok((await f.sessions.list()).every(s=>s.phase==="STOPPED"));
});

test("T10 explicit defaults from checked source preserve other chat settings and active snapshot",async()=>{
 const f=fixture();await f.targets.save(1,ak,{...defaultSettings(),turnLimit:77},false);
 await f.targets.save(2,bk,{...defaultSettings(),turnLimit:90},true);
 const active=await f.start(2,bk);
 const p=await f.targets.preview(1,ak,"tr","continue");
 await assert.rejects(f.targets.setDefaults(1,ak,{...p.settings,turnLimit:76}),/PREVIEW_MISMATCH/);
 await f.targets.setDefaults(1,ak,p.settings);
 const d=(await f.store.read()).data;assert.equal(d.preferences.defaults.turnLimit,77);
 assert.equal(d.chats[bk].settings.turnLimit,90);assert.equal(d.chats[bk].favorite,true);
 assert.equal((await f.sessions.list()).find(s=>s.id===active.id).turnLimit,90);
});

test("T07 frozen/discarded target pauses safely, wake requires explicit resume",async()=>{
 const f=fixture(),a=await f.start(2,bk);
 f.rows.get(2).frozen=true;await f.targets.onTabChanged(2,{frozen:true});
 const view=await f.targets.list(),sleep=view.rows.find(r=>r.tabId===2);
 assert.equal(sleep.status,"TAB_SUSPENDED");assert.equal(sleep.chatKey,null);assert.ok(!Object.hasOwn(sleep,"hintKey"));
 assert.equal(view.sessions.find(s=>s.id===a.id).phase,"PAUSED");assert.equal(view.sessions.find(s=>s.id===a.id).reason,"TAB_SUSPENDED");
 await assert.rejects(f.targets.prepare(2,bk,a.id,true),/TAB_SUSPENDED/);
 f.rows.get(2).frozen=false;await f.targets.onTabChanged(2,{frozen:false});
 assert.equal((await f.targets.list()).sessions.find(s=>s.id===a.id).phase,"PAUSED");
 await f.targets.change(2,bk,a.id,"resume",true);
 assert.equal((await f.targets.list()).sessions.find(s=>s.id===a.id).phase,"READY");
 f.rows.get(2).discarded=true;await f.targets.onTabChanged(2,{discarded:true});
 assert.equal((await f.targets.list()).sessions.find(s=>s.id===a.id).reason,"TAB_SUSPENDED");
});
test("T07 duplicate healthy view survives sleep; loading cannot authorize target",async()=>{
 const f=fixture(),a=await f.start();
 f.rows.get(1).frozen=true;await f.targets.onTabChanged(1,{frozen:true});
 assert.equal((await f.targets.list()).sessions.find(s=>s.id===a.id).phase,"READY");
 await assert.rejects(f.targets.prepare(1,ak,a.id,true),/TAB_SUSPENDED/);
 assert.equal((await f.targets.prepare(3,ak,a.id,true)).delivery,"NOT_SENT");
 f.rows.get(3).status="loading";await f.targets.onTabChanged(3,{status:"loading"});
 await assert.rejects(f.targets.prepare(3,ak,a.id,true),/UNKNOWN_STATE/);
 assert.equal((await f.targets.list()).sessions.find(s=>s.id===a.id).phase,"PAUSED");
});

test("T07-11 selected stop cancels not-yet-started selected batch item, other target proceeds",async()=>{
 const f=fixture(),a=await f.targets.preview(1,ak,"tr","continue"),b=await f.targets.preview(2,bk,"tr","continue");
 const item=p=>({tabId:p.tabId,chatKey:p.chatKey,config:{expectedText:p.text,expectedSettings:p.settings,confirmed:true,language:"tr",variant:"continue"}});
 const pending=f.targets.batchStart([item(a),item(b)]),stop=f.targets.stopSelected([bk]);
 const results=await pending;await stop;assert.equal(results[0].ok,true);assert.equal(results[1].error,"SESSION_HALTED");
 const state=await f.sessions.list();assert.equal(state.length,1);assert.equal(state[0].chatKey,ak);
});
test("T07-12 offline stops active sessions without rearming; title events do not rescan",async()=>{
 const f=fixture(),a=await f.start(),b=await f.start(2,bk),q=f.query();
 await f.targets.onTabChanged(1,{title:"new title"});assert.equal(f.query(),q);
 await f.targets.onConnectionLost();assert.ok((await f.sessions.list()).every(s=>s.phase==="INTERVENTION_REQUIRED"&&s.reason==="CONNECTION_LOST"));
 await f.targets.list();await assert.rejects(f.targets.prepare(1,ak,a.id,true),/CONNECTION_LOST/);
 f.targets.onConnectionRestored();await assert.rejects(f.targets.prepare(1,ak,a.id,true),/INVALID_TRANSITION/);
});

test("T07 selected stop fences an in-flight local preparation without stopping other master",async()=>{
 const f=fixture(),a=await f.start(),b=await f.start(2,bk);
 let enter,release;const entered=new Promise(r=>enter=r),gate=new Promise(r=>release=r),original=f.sessions.prepare;
 f.sessions.prepare=async(...args)=>{const result=await original(...args);enter();await gate;return result};
 const pending=f.targets.prepare(1,ak,a.id,true);await entered;
 const stop=f.targets.stopSelected([ak]);release();
 await assert.rejects(pending,/SESSION_HALTED/);await stop;
 const list=await f.sessions.list();assert.equal(list.find(s=>s.id===a.id).phase,"STOPPED");assert.equal(list.find(s=>s.id===b.id).phase,"READY");
});
test("T07 pause fences queued resume and offline during a start never returns ready",async()=>{
 const f=fixture(),a=await f.start();await f.targets.change(1,ak,a.id,"pause",false);
 const resume=f.targets.change(1,ak,a.id,"resume",true),pause=f.targets.change(1,ak,a.id,"pause",false);
 await assert.rejects(resume,/SESSION_HALTED/);await assert.rejects(pause,/INVALID_TRANSITION/);
 let enter,release;const entered=new Promise(r=>enter=r),gate=new Promise(r=>release=r),original=f.sessions.start;
 f.sessions.start=async(...args)=>{const result=await original(...args);enter();await gate;return result};
 const pending=f.start(2,bk);await entered;const loss=f.targets.onConnectionLost();release();
 await assert.rejects(pending,/CONNECTION_LOST/);await loss;
 const view=await f.targets.list();assert.equal(view.offline,true);assert.equal(view.sessions.find(s=>s.chatKey===bk).phase,"INTERVENTION_REQUIRED");
 f.targets.onConnectionRestored();assert.equal((await f.targets.list()).offline,false);
});
