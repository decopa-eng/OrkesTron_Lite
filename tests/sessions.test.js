import test from "node:test";
import assert from "node:assert/strict";
import {createSessions} from "../src/services/sessions.js";
import {createSettingsStore,SETTINGS_KEY} from "../src/services/settings-store.js";
import {createCommandLibrary} from "../src/services/command-library.js";
import {createHandler} from "../src/services/messaging.js";
import {defaultSettings,verifiedChat} from "../src/core/settings-schema.js";
const A={provider:"chatgpt",conversationId:"00000000-0000-0000-0000-000000000001",verified:true},B={...A,conversationId:"00000000-0000-0000-0000-000000000002"};
const ak=verifiedChat(A),bk=verifiedChat(B);
function fixture(){
 const map={};let mono=0,wall=100000,id=0,fail=false,reads=0;
 const area={async get(k){reads++;return Object.hasOwn(map,k)?{[k]:structuredClone(map[k])}:{}},async set(v){if(fail){fail=false;throw Error("quota")}Object.assign(map,structuredClone(v))}};
 const store=createSettingsStore(area),clock={monotonic:()=>mono,wall:()=>wall};
 const open=(syntheticEvidence=true)=>createSessions(store,{clock,syntheticEvidence,makeId:()=>String(++id)});
 const sessions=open(),library=createCommandLibrary(store,{makeId:()=>String(++id)});
 async function setup(identity=A,limit=20,mode="manual",commandId="OP-01"){
  await store.saveChat(identity,{...defaultSettings(),turnLimit:limit,mode,commandId},false);
  const p=await library.preview(commandId,"tr","continue");
  return {expectedText:p.text,revision:p.revision,confirmed:true,language:"tr"};
 }
 async function start(identity=A,limit=20){return sessions.start(identity,await setup(identity,limit))}
 const advance=(ms,wallMs=ms)=>{mono+=ms;wall+=wallMs};
 return {map,store,sessions,library,open,setup,start,advance,reads:()=>reads,fail:()=>{fail=true}};
}
const evidence=r=>({...r,verified:true});
test("T06-01 manual state transitions and immutable command snapshot",async()=>{
 const f=fixture(),s=f.sessions;
 const created=await f.library.create("Personal","Original");
 const config=await f.setup(A,100,"manual",created.id);
 await assert.rejects(s.start(A,{...config,confirmed:false}),/SESSION_CONFIRMATION_REQUIRED/);
 const a=await s.start(A,config);
 assert.equal(a.phase,"READY");assert.equal(a.text,"Original");
 const p=await f.library.preview(created.id,"tr","continue");await f.library.edit(created.id,"Changed","New",p.revision);
 await f.store.saveChat(A,{...defaultSettings(),turnLimit:51},false);
 assert.equal((await s.prepare(A,a.id,true)).text,"Original");
 assert.equal((await s.status(A,a.id)).turnLimit,100);
 assert.equal((await s.status(A,a.id)).count,0);
 await s.pause(A,a.id);await assert.rejects(s.prepare(A,a.id,true),/INVALID_TRANSITION/);
 await assert.rejects(s.resume(A,a.id,false),/SESSION_CONFIRMATION_REQUIRED/);
 assert.equal((await s.resume(A,a.id,true)).phase,"READY");
 await s.stop(A,a.id);assert.equal((await s.status(A,a.id)).phase,"STOPPED");
 await assert.rejects(s.resume(A,a.id,true),/INVALID_TRANSITION/);
 const newer=await s.start(A,await f.setup(A,51));
 assert.notEqual(newer.id,a.id);await assert.rejects(s.status(A,a.id),/SESSION_STALE/);
 const auto=await f.setup(B,20,"auto");await assert.rejects(s.start(B,auto),/MODE_BLOCKED/);
});
test("T06-02 evidence-bound counting, waiting, limits and clock discontinuity",async()=>{
 const f=fixture(),s=f.sessions;let a=await f.start(A,51);
 const r=await s.reserveFixture(A,a.id);
 await assert.rejects(s.completeFixture(A,{...r,verified:false}),/INVALID_EVIDENCE/);
 assert.equal((await s.completeFixture(A,evidence(r))).count,1);
 await assert.rejects(s.completeFixture(A,evidence(r)),/EVIDENCE_STALE/);
 assert.equal((await s.status(A,a.id)).remainingMs,5000);
 await assert.rejects(s.reserveFixture(A,a.id),/INVALID_TRANSITION/);
 f.advance(5000);assert.equal((await s.status(A,a.id)).phase,"READY");
 for(const limit of [49,50,51,1000,Number.MAX_SAFE_INTEGER]){
  const g=fixture(),t=g.sessions,x=await g.start(A,limit);
  // Set a synthetic near-boundary checkpoint; exercise the real increment, not millions of loops.
  await g.store.updateSessionState(d=>({...d,checkpoints:{...d.checkpoints,[ak]:{...d.checkpoints[ak],count:limit-1}}}));
  const op=await t.reserveFixture(A,x.id),done=await t.completeFixture(A,evidence(op));
  assert.equal(done.count,limit);assert.equal(done.phase,"COMPLETE");
  await assert.rejects(t.reserveFixture(A,x.id),/INVALID_TRANSITION/);
 }
 const second=await s.reserveFixture(A,a.id);await s.completeFixture(A,evidence(second));
 f.advance(1000,10000);assert.equal((await s.status(A,a.id)).reason,"CLOCK_CHANGED");
 await assert.rejects(s.prepare(A,a.id,true),/INVALID_TRANSITION/);
});
test("T06-03 duplicate concurrent start/reservation, isolation and stale evidence",async()=>{
 const f=fixture(),s=f.sessions,cfg=await f.setup(A,100);
 const results=await Promise.allSettled([s.start(A,cfg),s.start(A,cfg)]);
 assert.equal(results.filter(r=>r.status==="fulfilled").length,1);
 const a=results.find(r=>r.status==="fulfilled").value,b=await f.start(B,100);
 const res=await Promise.allSettled([s.reserveFixture(A,a.id),s.reserveFixture(A,a.id)]);
 assert.equal(res.filter(r=>r.status==="fulfilled").length,1);
 const op=res.find(r=>r.status==="fulfilled").value;
 await assert.rejects(s.completeFixture(B,evidence(op)),/INVALID_EVIDENCE/);
 await s.completeFixture(A,evidence(op));
 assert.equal((await s.status(B,b.id)).count,0);
 assert.equal((await s.status(B,b.id)).phase,"READY");
});
test("T06-04 recreation and disruptions fail closed without rearm",async()=>{
 const f=fixture(),s=f.sessions,a=await f.start(A,100),b=await f.start(B,100);
 const op=await s.reserveFixture(B,b.id);
 const restarted=f.open();const list=await restarted.list();
 assert.equal(list.find(x=>x.chatKey===ak).phase,"PAUSED");
 assert.equal(list.find(x=>x.chatKey===bk).reason,"UNCERTAIN_OUTCOME");
 await assert.rejects(restarted.completeFixture(B,evidence(op)),/EVIDENCE_STALE/);
 await assert.rejects(restarted.resume(B,b.id,true),/INVALID_TRANSITION/);
 await restarted.resume(A,a.id,true);
 assert.equal((await restarted.disrupt(A,a.id,"TAB_CLOSED")).reason,"TAB_CLOSED");
 assert.equal((await restarted.status(A,a.id)).count,0);
 for(const reason of ["IDENTITY_CHANGED","CONNECTION_LOST","USAGE_LIMIT","UNKNOWN_STATE"]){
  const g=fixture(),x=await g.start();
  assert.equal((await g.sessions.disrupt(A,x.id,reason)).reason,reason);
 }
 assert.ok(!(await f.store.exportBackup()).includes("checkpoints"));
});
test("T06-05 selected stop, emergency stop, completed count preservation and ambiguous stop",async()=>{
 const f=fixture(),s=f.sessions,a=await f.start(A,2),b=await f.start(B,1);
 const bop=await s.reserveFixture(B,b.id);await s.completeFixture(B,evidence(bop));
 const aop=await s.reserveFixture(A,a.id);
 await s.stopSelected([A]);
 assert.equal((await s.status(A,a.id)).reason,"STOPPED_UNCERTAIN");
 assert.equal((await s.status(B,b.id)).phase,"COMPLETE");
 await assert.rejects(s.completeFixture(A,evidence(aop)),/EVIDENCE_STALE/);
 await s.emergencyStop();assert.equal((await s.status(B,b.id)).count,1);
 await assert.rejects(s.prepare(A,a.id,true),/SESSION_HALTED/);
});
test("T06 integration: production rejects synthetic transport and UI cannot forge target/evidence",async()=>{
 const f=fixture(),prod=f.open(false),cfg=await f.setup();
 const a=await prod.start(A,cfg);
 await assert.rejects(prod.reserveFixture(A,a.id),/MODE_BLOCKED/);
 assert.equal((await prod.prepare(A,a.id,true)).count,0);
 const url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url};
 const h=createHandler({storage:{read:async()=>undefined},provider:()=>({}),settingsStore:f.store,extensionId:"test",allowedUrls:[url],sessions:prod});
 const send=(type,extra={},who=sender)=>h({version:1,type,...extra},who);
 assert.equal((await send("ui.sessions.list")).data[0].phase,"READY");
 assert.equal((await send("ui.sessions.start",{identity:A})).error,"INVALID_REQUEST");
 assert.equal((await send("provider.complete",{verified:true})).error,"INVALID_REQUEST");
 assert.equal((await send("ui.sessions.emergencyStop",{}, {...sender,id:"foreign"})).error,"UNAUTHORIZED");
 assert.equal((await send("ui.sessions.emergencyStop")).data[0].phase,"STOPPED");
});
test("T06 storage failure does not count or allow further preparation after failed emergency",async()=>{
 const f=fixture(),s=f.sessions,a=await f.start(),op=await s.reserveFixture(A,a.id);
 f.fail();await assert.rejects(s.completeFixture(A,evidence(op)));
 assert.equal((await s.status(A,a.id)).count,0);
 f.fail();await assert.rejects(s.emergencyStop());
 await assert.rejects(s.completeFixture(A,evidence(op)),/SESSION_HALTED/);
 const reopened=f.open();assert.equal((await reopened.list())[0].reason,"UNCERTAIN_OUTCOME");
});

test("T06 failed stop latch cannot be cleared by unrelated start or resume",async()=>{
 const f=fixture(),s=f.sessions,a=await f.start(A,10),b=await f.start(B,10);
 await s.pause(B,b.id);f.fail();await assert.rejects(s.emergencyStop());
 await assert.rejects(s.resume(B,b.id,true),/SESSION_HALTED/);
 await assert.rejects(s.start(B,await f.setup(B,10)),/SESSION_HALTED/);
 await s.stopSelected([B]);
 await assert.rejects(s.prepare(A,a.id,true),/SESSION_HALTED/);
 await s.emergencyStop();
 assert.equal((await s.status(A,a.id)).phase,"STOPPED");
 const next=await s.start(A,await f.setup(A,10));assert.equal(next.phase,"READY");
});
test("T06 uncertain state requires explicit abandonment, preserving count and rejecting old evidence",async()=>{
 const f=fixture(),s=f.sessions,a=await f.start(A,10);
 let op=await s.reserveFixture(A,a.id);await s.completeFixture(A,evidence(op));f.advance(5000);
 op=await s.reserveFixture(A,a.id);await s.stop(A,a.id);
 await assert.rejects(s.dismissIntervention(A,a.id,false),/SESSION_CONFIRMATION_REQUIRED/);
 assert.equal((await s.dismissIntervention(A,a.id,true)).count,1);
 assert.equal((await s.status(A,a.id)).phase,"STOPPED");
 const next=await s.start(A,await f.setup(A,10));
 assert.notEqual(next.id,a.id);await assert.rejects(s.completeFixture(A,evidence(op)),/SESSION_STALE/);
});

test("T08 inapplicable pause and stale stop do not latch unrelated sessions",async()=>{
 const f=fixture(),s=f.sessions,a=await f.start(A,10),b=await f.start(B,10);
 await s.stop(A,a.id);
 await assert.rejects(s.pause(A,a.id),/INVALID_TRANSITION/);
 await assert.rejects(s.stop(A,"stale-id"),/SESSION_STALE/);
 assert.equal((await s.prepare(B,b.id,true)).phase,"READY");
});

test("T10 stable session list reads storage once instead of per record",async()=>{
 const f=fixture();await f.start(A,10);await f.start(B,10);
 const original=f.store.read;let reads=0;f.store.read=()=>{reads++;return original()};
 const list=await f.sessions.list();assert.equal(list.length,2);assert.equal(reads,1);
});

test("suspended checkpoint preserves confirmed count and abandons uncertain operation",async()=>{
 const f=fixture(),s=f.sessions,a=await f.start(A,10);
 const op=await s.reserveFixture(A,a.id);await s.completeFixture(A,evidence(op));
 f.advance(5000);const ready=await s.status(A,a.id);assert.equal(ready.phase,"READY");
 const pending=await s.reserveFixture(A,a.id);const suspended=await s.suspend(A,a.id);
 assert.equal(suspended.phase,"INTERVENTION_REQUIRED");assert.equal(suspended.reason,"UNCERTAIN_OUTCOME");assert.equal(suspended.count,1);
 await assert.rejects(s.completeFixture(A,evidence(pending)),/EVIDENCE_STALE/);
 await assert.rejects(s.resume(A,a.id,true),/INVALID_TRANSITION/);
});

test("T06/T10 waiting list and deadline scan use a single read, expire together in one revision",async()=>{
 const f=fixture(),s=f.sessions,a=await f.start(A,10),b=await f.start(B,10);
 await s.completeFixture(A,evidence(await s.reserveFixture(A,a.id)));await s.completeFixture(B,evidence(await s.reserveFixture(B,b.id)));
 let before=f.reads();assert.ok((await s.list()).every(x=>x.remainingMs===5000));assert.equal(f.reads()-before,1);
 before=f.reads();assert.equal(await s.nextLocalDeadline(),5000);assert.equal(f.reads()-before,1);
 const revision=(await f.store.read()).revision;f.advance(5000);assert.ok((await s.list()).every(x=>x.phase==="READY"));assert.equal((await f.store.read()).revision,revision+1);
 assert.equal(await s.nextLocalDeadline(),null);
});

test("R08 cold worker failed stop during restart reconciliation retains safety latch",async()=>{
 for(const action of ["stop","pause","emergencyStop","stopSelected","revokeLiveMode"]){
  const f=fixture(),a=await f.start(),cold=f.open();
  f.fail();
  const attempt=action==="emergencyStop"?cold.emergencyStop():action==="stopSelected"?cold.stopSelected([A]):action==="revokeLiveMode"?cold.revokeLiveMode("auto"):cold[action](A,a.id);
  await assert.rejects(attempt);
  const recovered=await cold.status(A,a.id);
  assert.equal(recovered.phase,"PAUSED");assert.equal(recovered.halted,true);assert.equal(recovered.count,0);
  await assert.rejects(cold.resume(A,a.id,true),/SESSION_HALTED/);
  await assert.rejects(cold.start(B,await f.setup(B)),/SESSION_HALTED/);
  await cold.emergencyStop();
  assert.equal((await cold.status(A,a.id)).phase,"STOPPED");
  assert.equal((await cold.start(B,await f.setup(B))).phase,"READY");
 }
});
