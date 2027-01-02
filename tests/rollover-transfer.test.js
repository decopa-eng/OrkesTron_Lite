import test from "node:test";
import assert from "node:assert/strict";
import {createSessions} from "../src/services/sessions.js";
import {createSettingsStore} from "../src/services/settings-store.js";
import {createCommandLibrary} from "../src/services/command-library.js";
import {defaultSettings} from "../src/core/settings-schema.js";
import {createHandler} from "../src/services/messaging.js";
import {createChatTargets} from "../src/services/chat-targets.js";
import {createTabAdapter} from "../src/adapters/chatgpt/tabs.js";
const uuid=n=>"00000000-0000-0000-0000-"+String(n).padStart(12,"0");
const identity=n=>({provider:"chatgpt",conversationId:uuid(n),verified:true});
const key=n=>"chatgpt:"+uuid(n);
function fixture(synthetic=true,manualRollover=false){
 let id=0,ms=0,failMode=null;
 const db={},area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){if(failMode==="before"){failMode=null;throw Error("quota")}Object.assign(db,structuredClone(v));if(failMode==="after"){failMode=null;throw Error("ack lost")}}};
 const store=createSettingsStore(area),library=createCommandLibrary(store);
 const open=()=>createSessions(store,{manualRollover:true,syntheticEvidence:synthetic,syntheticContinuation:synthetic,makeId:()=>String(++id),clock:{monotonic:()=>ms,wall:()=>100000+ms}});
 const s=open();
 const revision=async()=> (await store.read()).revision;
 const rows=new Map(),tab=(n,scope="normal")=>({id:n,windowId:1,url:"https://chatgpt.com/"+(scope==="normal"?"":"g/"+scope+"/")+"c/"+uuid(n),title:"same"});
 rows.set(1,tab(1));
 const adapter=createTabAdapter({tabs:{async query(){return [...rows.values()]},async get(n){if(!rows.has(n))throw Error("closed");return rows.get(n)}},permissions:{async contains(){return true}}});
 const targets=createChatTargets({adapter,store,sessions:s,library,manualRollover});
 const start=async(n=1,limit=997)=>{const d=defaultSettings();await store.saveChat(identity(n),{...d,turnLimit:limit,rollover:{...d.rollover,enabled:true,turns:true,turnInterval:1}},false);const p=await library.preview("OP-01","tr","continue");return s.start(identity(n),{expectedText:p.text,revision:p.revision,confirmed:true,language:"tr"})};
 const begin=async(a,n=1,extra={})=>s.reserveRollover(identity(n),a.id,{scope:"normal",excluded:[key(n)],confirmed:true,safeState:true,revision:await revision(),...extra});
 const commit=async(a,b,from=1,to=2,extra={})=>s.transferRollover(identity(from),a.id,identity(to),{operationId:b.rolloverPending.id,scope:"normal",confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await revision(),...extra});
 const work=async(a,n)=>{const op=await s.reserveFixture(identity(n),a.id);await s.completeFixture(identity(n),{...op,verified:true});ms+=5000;return s.status(identity(n),a.id)};
 return {s,open,store,library,revision,rows,tab,targets,start,begin,commit,work,fail:x=>failMode=x};
}
test("R07 local handoff keeps single master and exact counter; old and duplicate operation rejected",async()=>{
 const f=fixture(),a=await f.start(),worked=await f.work(a,1),b=await f.begin(a);
 assert.equal(worked.count,1);assert.equal(b.phase,"PAUSED");
 await assert.rejects(f.s.prepare(identity(1),a.id,true),/INVALID_TRANSITION/);
 await assert.rejects(f.s.resume(identity(1),a.id,true),/ROLLOVER_REQUIRED/);
 await assert.rejects(f.begin(a),/INVALID_TRANSITION/);
 await assert.rejects(f.commit(a,b,1,2,{contextReady:false}),/SESSION_CONFIRMATION_REQUIRED/);
 const c=await f.commit(a,b);assert.equal(c.masterId,a.id);assert.equal(c.count,1);assert.equal(c.segmentCount,0);assert.equal(c.remainingTurns,996);assert.equal(c.phase,"PAUSED");assert.equal(c.text,a.text);assert.deepEqual(c.settings,a.settings);
 assert.equal((await f.s.list()).length,1);
 await assert.rejects(f.s.status(identity(1),a.id),/SESSION_NOT_FOUND/);
 await assert.rejects(f.commit(a,b),/SESSION_NOT_FOUND/);
 await assert.rejects(f.s.resume(identity(2),a.id,true,"g-p-other"),/ROLLOVER_SCOPE_MISMATCH/);
 await f.s.resume(identity(2),a.id,true,"normal");
 await assert.rejects(f.s.prepare(identity(2),a.id,true,"g-p-other"),/ROLLOVER_SCOPE_MISMATCH/);assert.equal((await f.work(a,2)).count,2);
});
test("R07 candidate scope, existing open chat, prior revision, and existing checkpoint are rejected",async()=>{
 const f=fixture(),a=await f.start(),b=await f.begin(a,1,{excluded:[key(1),key(2)]});
 await assert.rejects(f.commit(a,b,1,2),/ROLLOVER_TARGET_CONFLICT/);
 await assert.rejects(f.commit(a,b,1,3,{scope:"g-p-other"}),/ROLLOVER_SCOPE_MISMATCH/);
 await assert.rejects(f.commit(a,b,1,3,{revision:0}),/COMMAND_STALE/);
 await f.start(3);await assert.rejects(f.commit(a,b,1,3),/ROLLOVER_TARGET_CONFLICT/);
 assert.equal((await f.s.list()).length,2);
});
test("R07 restart, explicit recovery, stop cancellation and lost write acknowledgement",async()=>{
 const f=fixture(),a=await f.start(),b=await f.begin(a),next=f.open();
 const recovered=await next.status(identity(1),a.id);assert.equal(recovered.reason,"ROLLOVER_UNCERTAIN");
 await assert.rejects(next.resume(identity(1),a.id,true),/INVALID_TRANSITION/);
 const conf={operationId:b.rolloverPending.id,scope:"normal",confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()};
 f.fail("before");await assert.rejects(next.transferRollover(identity(1),a.id,identity(2),conf));assert.equal((await next.list()).length,1);
 f.fail("after");const moved=await next.transferRollover(identity(1),a.id,identity(2),conf);assert.equal(moved.phase,"PAUSED");assert.equal(moved.count,0);
 const g=fixture(),x=await g.start(),y=await g.begin(x);await g.s.emergencyStop();
 await assert.rejects(g.commit(x,y),/SESSION_HALTED/);assert.equal((await g.s.status(identity(1),x.id)).phase,"STOPPED");
});
test("R07 native metadata path rejects wrong route and preserves candidate settings",async()=>{
 const f=fixture(),a=await f.start();f.rows.set(2,f.tab(2));const b=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(3,f.tab(3,"g-p-other"));
 const config=async()=>({operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()});
 await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),await config()),/ROLLOVER_TARGET_CONFLICT/);
 await assert.rejects(f.targets.transferRollover(key(1),a.id,3,key(3),await config()),/ROLLOVER_SCOPE_MISMATCH/);
 f.rows.set(4,f.tab(4));await f.store.saveChat(identity(4),{...defaultSettings(),turnLimit:51},true);
 f.rows.delete(1);const c=await f.targets.transferRollover(key(1),a.id,4,key(4),await config());
 assert.equal(c.chatKey,key(4));assert.equal(c.phase,"PAUSED");assert.equal((await f.store.read()).data.chats[key(4)].settings.turnLimit,51);
});
test("R07 101 transfers preserve total, reject prior segment and require no second active target",async()=>{
 const f=fixture(),a=await f.start(1,105);let n=1;
 for(;n<=101;n++){await f.work(a,n);const b=await f.begin(a,n);if(n===2)await assert.rejects(f.commit(a,b,n,1),/ROLLOVER_TARGET_CONFLICT/);const c=await f.commit(a,b,n,n+1);assert.equal(c.count,n);assert.equal(c.segmentIndex,n+1);assert.equal((await f.s.list()).length,1);await f.s.resume(identity(n+1),a.id,true,"normal")}
 const last=await f.s.status(identity(n),a.id);assert.equal(last.count,101);assert.equal(last.remainingTurns,4);
});

test("R07 selected stop during committed handoff stops destination without affecting other master",async()=>{
 const f=fixture(),a=await f.start();f.rows.set(3,f.tab(3));const other=await f.start(3);const b=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2));
 let release,entered;const gate=new Promise(r=>release=r),ready=new Promise(r=>entered=r),original=f.s.transferRollover;
 f.s.transferRollover=async(...args)=>{const result=await original(...args);entered();await gate;return result};
 const transfer=f.targets.transferRollover(key(1),a.id,2,key(2),{operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()});
 await ready;const stop=f.targets.stopSelected([key(1)]);release();
 await assert.rejects(transfer,/SESSION_HALTED/);await stop;
 assert.equal((await f.s.status(identity(2),a.id)).phase,"STOPPED");
 assert.equal((await f.s.status(identity(3),other.id)).phase,"READY");
});
test("R07 transferred scope change cannot resume or prepare through tab adapter",async()=>{
 const f=fixture(),a=await f.start(),b=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2));await f.targets.transferRollover(key(1),a.id,2,key(2),{operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2,"g-p-other"));await assert.rejects(f.targets.change(2,key(2),a.id,"resume",true),/ROLLOVER_SCOPE_MISMATCH/);
 f.rows.set(2,f.tab(2));await f.targets.change(2,key(2),a.id,"resume",true);
 f.rows.set(2,f.tab(2,"g-p-other"));await f.targets.list();
 assert.equal((await f.s.status(identity(2),a.id)).phase,"INTERVENTION_REQUIRED");
});

test("R07 manual-only service handoff uses no synthetic send authority and requires fresh resume",async()=>{
 const f=fixture(false),scope="g-p-example";
 f.rows.set(1,f.tab(1,scope));
 const a=await f.start();
 await assert.rejects(f.s.reserveFixture(identity(1),a.id),/MODE_BLOCKED/);
 const b=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2,scope));f.rows.delete(1);
 const c=await f.targets.transferRollover(key(1),a.id,2,key(2),{operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()});
 assert.equal(c.count,0);assert.equal(c.phase,"PAUSED");
 await assert.rejects(f.targets.prepare(2,key(2),a.id,true),/INVALID_TRANSITION/);
 const resumed=await f.targets.change(2,key(2),a.id,"resume",true);assert.equal(resumed.phase,"READY");
 const local=await f.targets.prepare(2,key(2),a.id,true);assert.equal(local.delivery,"NOT_SENT");assert.equal(local.count,0);
 const recovered=await f.open().status(identity(2),a.id);assert.equal(recovered.phase,"PAUSED");assert.equal(recovered.segmentIndex,2);assert.equal(recovered.count,0);
});
test("R07 bounded history rejects further reservation without losing current master",async()=>{
 const f=fixture(),a=await f.start();
 await f.store.updateSessionState(d=>({...d,checkpoints:{...d.checkpoints,[key(1)]:{...d.checkpoints[key(1)],count:500,segment:{index:501,startCount:500,activeMs:0},transfer:{scope:"normal",history:Array.from({length:500},(_,i)=>key(i+2)),pending:null}}}}));
 const before=await f.store.read();await assert.rejects(f.begin(a),/ROLLOVER_CAPACITY/);assert.deepEqual(await f.store.read(),before);
});

test("R07 runtime handoff requires authorized sender and exact attestations; stale cancel cannot stop another session",async()=>{
 const f=fixture(false),a=await f.start(),url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url};
 const h=createHandler({storage:{read:async()=>undefined},provider:()=>({}),extensionId:"test",allowedUrls:[url],settingsStore:f.store,commandLibrary:f.library,sessions:f.s,chatTargets:f.targets});
 const send=(type,fields,who=sender)=>h({version:1,type,...fields},who);
 const reserve={tabId:1,chatKey:key(1),id:a.id,revision:await f.revision(),confirmed:true,safeState:true,limitKind:"none"};
 assert.equal((await send("ui.targets.rolloverReserve",reserve,{...sender,id:"foreign"})).error,"UNAUTHORIZED");
 assert.equal((await send("ui.targets.rolloverReserve",{...reserve,scope:"normal"})).error,"INVALID_REQUEST");
 assert.equal((await send("ui.targets.rolloverReserve",{...reserve,limitKind:"quota"})).error,"ROLLOVER_REQUIRED");
 const b=await send("ui.targets.rolloverReserve",reserve);assert.equal(b.ok,true);
 f.rows.set(2,f.tab(2));
 const config={sourceKey:key(1),id:a.id,tabId:2,chatKey:key(2),operationId:b.data.rolloverPending.id,revision:await f.revision(),confirmed:true,newChat:true,contextReady:false,safeState:true};
 assert.equal((await send("ui.targets.rolloverCommit",config)).error,"INVALID_REQUEST");
 f.rows.delete(1);
 const cancel={sourceKey:key(1),id:a.id,operationId:b.data.rolloverPending.id};
 assert.equal((await send("ui.targets.rolloverCancel",{...cancel,operationId:"wrong"})).error,"ROLLOVER_STALE");
 assert.equal((await send("ui.targets.rolloverCancel",cancel)).ok,true);
 assert.equal((await f.s.status(identity(1),a.id)).phase,"STOPPED");
 const fresh=await f.start();assert.equal((await send("ui.targets.rolloverCancel",cancel)).error,"SESSION_STALE");assert.equal((await f.s.status(identity(1),fresh.id)).phase,"READY");
});

test("R07 initial native scope is bound at start, before first handoff; queued exact cancellation fences transfer",async()=>{
 const f=fixture(false),settings=defaultSettings();settings.rollover.enabled=true;
 await f.store.saveChat(identity(1),settings,false);
 const preview=await f.targets.preview(1,key(1),"tr","continue");
 const a=await f.targets.start(1,key(1),{expectedText:preview.text,revision:preview.revision,confirmed:true,language:"tr"});
 assert.equal(a.rolloverScope,"normal");
 f.rows.set(1,f.tab(1,"g-p-other"));await assert.rejects(f.targets.prepare(1,key(1),a.id,true),/ROLLOVER_SCOPE_MISMATCH/);
 f.rows.set(1,f.tab(1));const b=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2));
 const config={operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()};
 const transfer=f.targets.transferRollover(key(1),a.id,2,key(2),config);
 const cancellation=f.targets.cancelRollover(key(1),a.id,b.rolloverPending.id);
 await assert.rejects(transfer,/SESSION_HALTED/);await cancellation;
 assert.equal((await f.s.status(identity(1),a.id)).phase,"STOPPED");
 assert.equal((await f.s.list()).length,1);
});

test("R07 failed exact cancellation latches shared storage safety; retry cannot move pending handoff",async()=>{
 const f=fixture(false),a=await f.start(),b=await f.begin(a);
 f.fail("before");await assert.rejects(f.s.cancelRollover(identity(1),a.id,b.rolloverPending.id));
 await assert.rejects(f.commit(a,b),/SESSION_HALTED/);
 assert.equal((await f.s.status(identity(1),a.id)).count,0);
 await f.s.cancelRollover(identity(1),a.id,b.rolloverPending.id);
 await assert.rejects(f.start(2),/SESSION_HALTED/);
 await f.s.emergencyStop();
 const fresh=await f.start(2);assert.equal(fresh.phase,"READY");
});

test("T10 pending handoff loses previous approval on offline; reconnect requires fresh revision and does not resume",async()=>{
 const f=fixture(false),a=await f.start(),b=await f.begin(a);f.rows.set(2,f.tab(2));
 const cfg={operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()};
 await f.targets.onConnectionLost();
 assert.equal((await f.s.status(identity(1),a.id)).reason,"ROLLOVER_UNCERTAIN");
 await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),cfg),/CONNECTION_LOST/);
 f.targets.onConnectionRestored();
 await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),cfg),/COMMAND_STALE/);
 const moved=await f.targets.transferRollover(key(1),a.id,2,key(2),{...cfg,revision:await f.revision()});
 assert.equal(moved.phase,"PAUSED");assert.equal(moved.count,0);
});
test("T10 optional power permission loss does not invalidate handoff; host loss revokes old review",async()=>{
 const f=fixture(false),a=await f.start(),b=await f.begin(a);
 const rev=await f.revision();await f.targets.onPermissionRemoved({permissions:["power"]});assert.equal(await f.revision(),rev);
 await f.targets.onPermissionRemoved({origins:["https://chatgpt.com/*"]});
 assert.equal((await f.s.status(identity(1),a.id)).reason,"ROLLOVER_UNCERTAIN");
 assert.ok(await f.revision()>rev);f.rows.set(2,f.tab(2));
 const cfg={operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:rev};
 await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),cfg),/COMMAND_STALE/);
});

test("T10 reserved rollover is review-only in recovery, not a resumable checkpoint",async()=>{
 const f=fixture(false),a=await f.start();await f.begin(a);
 assert.deepEqual(await f.store.recover(identity(1)),{status:"INTERVENTION_REQUIRED"});
});

test("T07 failed interruption write latches authority after reconnection",async()=>{
 const f=fixture(false),a=await f.start(),b=await f.begin(a);f.rows.set(2,f.tab(2));
 const cfg={operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()};
 f.fail("before");await assert.rejects(f.targets.onConnectionLost());f.targets.onConnectionRestored();
 await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),cfg),/SESSION_HALTED/);
 assert.equal((await f.s.status(identity(1),a.id)).count,0);
 await f.s.emergencyStop();assert.equal((await f.s.status(identity(1),a.id)).phase,"STOPPED");
});

test("T07 stale pause must not cancel or stop a pending local handoff",async()=>{
 const f=fixture(false),a=await f.start(),b=await f.begin(a);f.rows.set(2,f.tab(2));
 const config={operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()};
 const moved=f.targets.transferRollover(key(1),a.id,2,key(2),config);
 const pause=f.targets.change(1,key(1),a.id,"pause",false);
 const result=await moved;assert.equal(result.phase,"PAUSED");await assert.rejects(pause,/SESSION_NOT_FOUND/);
 assert.equal((await f.s.status(identity(2),a.id)).phase,"PAUSED");assert.equal(result.count,0);
});

test("R08 manual handoff refuses still-open source with changed or unavailable scope",async()=>{
 const f=fixture(false),a=await f.start(),b=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2));
 const config={operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()};
 for(const row of [f.tab(1,"g-p-other"),{...f.tab(1),status:"loading"},{...f.tab(1),discarded:true}]){
  f.rows.set(1,row);
  await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),config),/ROLLOVER_SCOPE_MISMATCH/);
  const state=await f.s.status(identity(1),a.id);
  assert.equal(state.rolloverPending.id,b.rolloverPending.id);
  assert.equal(state.phase,"PAUSED");assert.equal((await f.s.list()).length,1);
 }
 f.rows.delete(1);
 const moved=await f.targets.transferRollover(key(1),a.id,2,key(2),config);
 assert.equal(moved.phase,"PAUSED");assert.equal(moved.count,0);
});
test("R08 manual handoff rejects candidate scope change during final metadata validation",async()=>{
 const f=fixture(false),a=await f.start(),b=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2));
 const list=f.targets.list; // The test uses native metadata only; no provider operations.
 const config={operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()};
 const original=f.s.status;let changed=false;
 f.s.status=async(...args)=>{const state=await original(...args);if(!changed){changed=true;f.rows.set(2,f.tab(2,"g-p-other"))}return state};
 await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),config),/IDENTITY_CHANGED/);
 assert.equal((await f.s.list()).length,1);
 assert.equal((await f.s.status(identity(1),a.id)).rolloverPending.id,b.rolloverPending.id);
});

test("T07-18 handoff rejects conflicting source route even when a matching duplicate is present",async()=>{
 const f=fixture(false),a=await f.start();
 f.rows.set(7,{...f.tab(1,"g-p-other"),id:7});
 const begin=async()=>f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 const before=await f.store.read();
 await assert.rejects(begin(),/ROLLOVER_SCOPE_MISMATCH/);
 assert.deepEqual(await f.store.read(),before);
 f.rows.delete(7);
 const b=await begin(),config=async()=>({operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2));
 f.rows.set(7,{...f.tab(1,"g-p-other"),id:7,status:"loading"});
 const pending=await f.store.read();
 await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),await config()),/ROLLOVER_SCOPE_MISMATCH/);
 assert.deepEqual(await f.store.read(),pending);
 f.rows.delete(7);
 const c=await f.targets.transferRollover(key(1),a.id,2,key(2),await config());
 assert.equal(c.phase,"PAUSED");assert.equal(c.masterId,a.id);assert.equal(c.count,0);
});
test("T07-18 handoff rejects ambiguous candidate route and allows matching duplicate views",async()=>{
 const f=fixture(false),a=await f.start();
 const b=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2));f.rows.set(7,{...f.tab(2,"g-p-other"),id:7});
 const config=async()=>({operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()});
 const pending=await f.store.read();
 await assert.rejects(f.targets.transferRollover(key(1),a.id,2,key(2),await config()),/ROLLOVER_SCOPE_MISMATCH/);
 assert.deepEqual(await f.store.read(),pending);
 f.rows.set(7,{...f.tab(2),id:7});
 const c=await f.targets.transferRollover(key(1),a.id,2,key(2),await config());
 assert.equal(c.phase,"PAUSED");assert.equal(c.count,0);assert.equal(c.segmentIndex,2);
 assert.equal((await f.s.list()).length,1);
});

test("T07-20 failed intervention dismissal fences old pending handoff until verified stop",async()=>{
 for(const cold of [false,true]){
  const f=fixture(false),a=await f.start(),b=await f.begin(a);
  const s=f.open();
  if(!cold)assert.equal((await s.status(identity(1),a.id)).reason,"ROLLOVER_UNCERTAIN");
  f.fail("before");
  await assert.rejects(s.dismissIntervention(identity(1),a.id,true));
  assert.equal((await s.status(identity(1),a.id)).halted,true);
  const cfg={operationId:b.rolloverPending.id,scope:"normal",confirmed:true,newChat:true,contextReady:true,safeState:true,revision:await f.revision()};
  await assert.rejects(s.transferRollover(identity(1),a.id,identity(2),cfg),/SESSION_HALTED/);
  assert.equal((await s.list()).length,1);assert.equal((await s.status(identity(1),a.id)).count,0);
  await s.emergencyStop();
  assert.equal((await s.status(identity(1),a.id)).phase,"STOPPED");
  assert.equal((await s.status(identity(1),a.id)).rolloverPending,undefined);
 }
});
test("T07-20 successful or stale dismissal preserves scope of existing stop semantics",async()=>{
 const f=fixture(false),a=await f.start(),b=await f.begin(a),s=f.open();
 await s.status(identity(1),a.id);
 await assert.rejects(s.dismissIntervention(identity(1),"stale",true),/SESSION_STALE/);
 assert.equal((await s.status(identity(1),a.id)).halted,false);
 await assert.rejects(s.dismissIntervention(identity(1),a.id,false),/SESSION_CONFIRMATION_REQUIRED/);
 const stopped=await s.dismissIntervention(identity(1),a.id,true);
 assert.equal(stopped.phase,"STOPPED");assert.equal(stopped.count,0);assert.equal(stopped.rolloverPending,undefined);
});

test("T07-18 candidate listing excludes known scope conflicts without hiding safe duplicates",async()=>{
 const f=fixture(false,true),a=await f.start();
 const pending=await f.targets.reserveRollover(1,key(1),a.id,{confirmed:true,safeState:true,revision:await f.revision()});
 f.rows.set(2,f.tab(2));f.rows.set(7,{...f.tab(2,"g-p-other"),id:7,status:"loading"});f.rows.set(3,f.tab(3));f.rows.set(8,{...f.tab(3),id:8});
 const visible=async()=>{const result=await f.targets.list();assert.equal(result.handoffs[0].operationId,pending.rolloverPending.id);return result.handoffs[0].candidates.map(r=>r.tabId)};
 assert.deepEqual(await visible(),[3,8]);
 f.rows.delete(7);assert.deepEqual(await visible(),[2,3,8]);
 f.rows.set(9,{...f.tab(1,"g-p-other"),id:9});assert.deepEqual(await visible(),[]);
 f.rows.delete(9);f.rows.set(1,{...f.tab(1),status:"loading"});assert.deepEqual(await visible(),[]);
 f.rows.delete(1);assert.deepEqual(await visible(),[2,3,8]);
 assert.equal((await f.s.status(identity(1),a.id)).count,0);
 assert.equal((await f.s.list()).length,1);
});
