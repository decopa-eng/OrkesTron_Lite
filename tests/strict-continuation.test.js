import test from "node:test";
import assert from "node:assert/strict";
import {createSessions} from "../src/services/sessions.js";
import {createSettingsStore} from "../src/services/settings-store.js";
import {createCommandLibrary} from "../src/services/command-library.js";
import {defaultSettings} from "../src/core/settings-schema.js";
const A={provider:"chatgpt",conversationId:"00000000-0000-0000-0000-000000000001",verified:true};
const B={...A,conversationId:"00000000-0000-0000-0000-000000000002"};
function fixture(){
 let i=0,ms=0;const db={};
 const area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}};
 const store=createSettingsStore(area),library=createCommandLibrary(store);
 const open=(enabled=true)=>createSessions(store,{syntheticEvidence:enabled,syntheticContinuation:enabled,makeId:()=>String(++i),clock:{monotonic:()=>ms,wall:()=>100000+ms}});
 const s=open();
 const sample=(sequence,mono,extra={})=>{ms=mono;return {sequence,mono,wall:100000+mono,generating:false,ready:true,suspended:false,role:"assistant",turn:"turn-a",draft:"empty",connection:"online",limit:false,documentId:"doc-a",...extra}};
 async function config(identity,mode,turnLimit=2,rollover){await store.saveChat(identity,{...defaultSettings(),mode,turnLimit,delaySeconds:3,...(rollover?{rollover}:{})},false);const p=await library.preview("OP-01","tr","continue");return {expectedText:p.text,revision:p.revision,confirmed:true,language:"tr"}}
 async function ready(identity=A,mode="confirm",turnLimit=2){
  const a=await s.start(identity,await config(identity,mode,turnLimit));
  await s.observeContinuationFixture(identity,a.id,sample(1,0));await s.observeContinuationFixture(identity,a.id,sample(2,1500));const state=await s.observeContinuationFixture(identity,a.id,sample(3,4500));assert.equal(state.ready,true);return a;
 }
 const reserve=(a,identity=A,extra={})=>s.reserveContinuationFixture(identity,a.id,{observation:sample(4,4501),expectedText:a.text,confirmed:true,reviewedSequence:3,...extra});
 const event=(op,kind,seq,time,extra={},deliveryId="delivery-a")=>({kind,chatKey:op.chatKey,sessionId:op.sessionId,operationId:op.operationId,deliveryId,observation:sample(seq,time,extra)});
 const delivered=op=>event(op,"DELIVERED",5,4600,{role:"user",turn:"user-b",ready:false});
 const started=op=>event(op,"STARTED",6,4700,{turn:"turn-b",generating:true,ready:false});
 const completed=(op,seq=7,time=5000)=>event(op,"COMPLETED",seq,time,{turn:"turn-b"});
 return {s,open,config,ready,reserve,event,delivered,started,completed,sample,store};
}
test("T07-08 exact metadata, duplicate observation, draft/identity/limit guard",async()=>{
 const f=fixture(),a=await f.ready();
 await assert.rejects(f.s.observeContinuationFixture(A,a.id,f.sample(3,4501)),/OBSERVATION_STALE/);
 await assert.rejects(f.s.observeContinuationFixture(A,a.id,f.sample(4,4502,{text:"not allowed"})),/INVALID_OBSERVATION/);
 await assert.rejects(f.reserve(a,A,{observation:f.sample(4,4503,{draft:"occupied"})}),/INVALID_TRANSITION/);
 assert.equal((await f.s.observeContinuationFixture(A,a.id,f.sample(5,4504,{limit:true}))).reason,"USAGE_LIMIT");
 assert.equal((await f.s.status(A,a.id)).count,0);
});
test("T07-09 fresh exact approval and one durable reservation",async()=>{
 const f=fixture(),a=await f.ready();
 await assert.rejects(f.reserve(a,A,{confirmed:false}),/SESSION_CONFIRMATION_REQUIRED/);
 await assert.rejects(f.reserve(a,A,{reviewedSequence:2}),/SESSION_CONFIRMATION_REQUIRED/);
 await assert.rejects(f.reserve(a,A,{expectedText:a.text+" "}),/PREVIEW_MISMATCH/);
 const [x,y]=await Promise.allSettled([f.reserve(a),f.reserve(a)]);
 assert.equal(x.status,"fulfilled");assert.equal(y.status,"rejected");assert.equal(x.value.delivery,"NOT_SENT");
 assert.equal((await f.s.status(A,a.id)).phase,"AWAITING_EVIDENCE");
 await assert.rejects(f.s.completeFixture(A,{...x.value,verified:true}),/MODE_BLOCKED/);
});
test("T07-10 ordered delivery and matching stable completion count exactly once",async()=>{
 const f=fixture(),a=await f.ready(A,"auto",1),op=await f.reserve(a,A,{confirmed:false});
 await assert.rejects(f.s.deliveryContinuationFixture(A,f.completed(op)),/INVALID_EVIDENCE/);
 await assert.rejects(f.s.deliveryContinuationFixture(B,f.delivered(op)),/EVIDENCE_STALE/);
 assert.equal((await f.s.deliveryContinuationFixture(A,f.delivered(op))).stage,"DELIVERED");
 await assert.rejects(f.s.deliveryContinuationFixture(A,f.delivered(op)),/EVIDENCE_STALE/);
 await assert.rejects(f.s.deliveryContinuationFixture(A,{...f.started(op),deliveryId:"other"}),/EVIDENCE_STALE/);
 assert.equal((await f.s.deliveryContinuationFixture(A,f.started(op))).stage,"STARTED");
 assert.equal((await f.s.deliveryContinuationFixture(A,f.completed(op))).stage,"STABILIZING");
 assert.equal((await f.s.status(A,a.id)).count,0);
 const done=await f.s.deliveryContinuationFixture(A,f.completed(op,8,6500));assert.equal(done.count,1);assert.equal(done.phase,"COMPLETE");
 await assert.rejects(f.s.deliveryContinuationFixture(A,f.completed(op,9,6501)),/EVIDENCE_STALE/);
});
test("T07-10 uncertain delivery, restart and stop cannot count or retry",async()=>{
 const f=fixture(),a=await f.ready(),op=await f.reserve(a);
 const result=await f.s.deliveryContinuationFixture(A,f.event(op,"DELIVERED",5,90000,{role:"user",turn:"user-b"}));
 assert.equal(result.phase,"INTERVENTION_REQUIRED");assert.equal((await f.s.status(A,a.id)).count,0);
 await assert.rejects(f.reserve(a),/INVALID_TRANSITION/);
 const g=fixture(),b=await g.ready(),pending=await g.reserve(b);
 await g.s.deliveryContinuationFixture(A,g.delivered(pending));const recovered=g.open();
 assert.equal((await recovered.status(A,b.id)).phase,"INTERVENTION_REQUIRED");
 await assert.rejects(recovered.deliveryContinuationFixture(A,g.started(pending)),/EVIDENCE_STALE/);
 const h=fixture(),c=await h.ready(),p=await h.reserve(c);await h.s.emergencyStop();
 await assert.rejects(h.s.deliveryContinuationFixture(A,h.delivered(p)),/SESSION_HALTED/);
 assert.equal((await h.s.status(A,c.id)).count,0);
});
test("T07 production and manual mode cannot use strict fixture capability",async()=>{
 const f=fixture(),config=await f.config(A,"auto");const production=f.open(false);
 await assert.rejects(production.start(A,config),/MODE_BLOCKED/);
 await assert.rejects(production.observeContinuationFixture(A,"x",f.sample(1,0)),/MODE_BLOCKED/);
 const a=await f.s.start(A,await f.config(A,"manual"));
 await assert.rejects(f.s.observeContinuationFixture(A,a.id,f.sample(1,0)),/INVALID_TRANSITION/);
});

test("T07 adverse reservation observation invalidates prior approval and document change stops session",async()=>{
 const f=fixture(),a=await f.ready();
 await assert.rejects(f.reserve(a,A,{observation:f.sample(4,4502,{draft:"occupied"})}),/INVALID_TRANSITION/);
 await assert.rejects(f.reserve(a,A,{observation:f.sample(5,4503),reviewedSequence:4}),/INVALID_TRANSITION/);
 await f.s.observeContinuationFixture(A,a.id,f.sample(6,6003));await f.s.observeContinuationFixture(A,a.id,f.sample(7,9003));
 await assert.rejects(f.reserve(a,A,{observation:f.sample(8,9004,{documentId:"new-doc"}),reviewedSequence:7}),/INVALID_TRANSITION/);
 const stopped=await f.s.status(A,a.id);assert.equal(stopped.phase,"INTERVENTION_REQUIRED");assert.equal(stopped.reason,"IDENTITY_CHANGED");assert.equal(stopped.count,0);
});
test("T07 missing ack deadline and contradictory completion require intervention",async()=>{
 const f=fixture(),a=await f.ready(),op=await f.reserve(a);
 f.sample(5,64502);const timed=await f.s.checkContinuationFixture(A,a.id);assert.equal(timed.phase,"INTERVENTION_REQUIRED");assert.equal(timed.count,0);
 await assert.rejects(f.s.deliveryContinuationFixture(A,f.delivered(op)),/EVIDENCE_STALE/);
 const g=fixture(),b=await g.ready(),p=await g.reserve(b);
 await g.s.deliveryContinuationFixture(A,g.delivered(p));await g.s.deliveryContinuationFixture(A,g.started(p));
 const other=g.event(p,"COMPLETED",7,5000,{turn:"unrelated-response"});
 const result=await g.s.deliveryContinuationFixture(A,other);assert.equal(result.phase,"INTERVENTION_REQUIRED");assert.equal((await g.s.status(A,b.id)).count,0);
});
test("T07 two distinct verified operations count to limit without duplicate or changed snapshot",async()=>{
 const f=fixture(),a=await f.ready(A,"auto",2),p=await f.reserve(a,A,{confirmed:false});
 await f.s.deliveryContinuationFixture(A,f.delivered(p));await f.s.deliveryContinuationFixture(A,f.started(p));await f.s.deliveryContinuationFixture(A,f.completed(p));
 const first=await f.s.deliveryContinuationFixture(A,f.completed(p,8,6500));assert.equal(first.count,1);assert.equal(first.phase,"WAITING");
 await f.store.saveChat(A,{...defaultSettings(),mode:"manual",turnLimit:99,delaySeconds:10},false);
 await f.s.observeContinuationFixture(A,a.id,f.sample(9,8000,{turn:"turn-b"}));
 const ready=await f.s.observeContinuationFixture(A,a.id,f.sample(10,11000,{turn:"turn-b"}));assert.equal(ready.ready,true);
 const op=await f.s.reserveContinuationFixture(A,a.id,{observation:f.sample(11,11001,{turn:"turn-b"}),expectedText:a.text,confirmed:false});assert.notEqual(op.operationId,p.operationId);
 await assert.rejects(f.s.deliveryContinuationFixture(A,f.completed(p,12,11002)),/EVIDENCE_STALE/);
 await f.s.deliveryContinuationFixture(A,f.event(op,"DELIVERED",12,11100,{role:"user",turn:"user-c",ready:false},"delivery-b"));
 await f.s.deliveryContinuationFixture(A,f.event(op,"STARTED",13,11200,{turn:"turn-c",generating:true,ready:false},"delivery-b"));
 await f.s.deliveryContinuationFixture(A,f.event(op,"COMPLETED",14,11300,{turn:"turn-c"},"delivery-b"));
 const end=await f.s.deliveryContinuationFixture(A,f.event(op,"COMPLETED",15,12800,{turn:"turn-c"},"delivery-b"));assert.equal(end.count,2);assert.equal(end.turnLimit,2);assert.equal(end.phase,"COMPLETE");
});

test("T07-11 actual core deadlines wake only for proof timeout, never reserve again",async()=>{
 const f=fixture(),a=await f.ready(),op=await f.reserve(a);
 assert.equal(await f.s.nextLocalDeadline(),60001);
 f.sample(5,64500);assert.equal(await f.s.nextLocalDeadline(),2);
 f.sample(6,64502);assert.equal(await f.s.nextLocalDeadline(),null);
 assert.equal((await f.s.status(A,a.id)).phase,"INTERVENTION_REQUIRED");
 assert.equal((await f.s.status(A,a.id)).count,0);
 await assert.rejects(f.s.deliveryContinuationFixture(A,f.delivered(op)),/EVIDENCE_STALE/);
});

test("R07 typed length/quota/unknown observations are distinct, length never grants a send",async()=>{
 for(const [kind,reason] of [["length","CONVERSATION_LENGTH_LIMIT"],["quota","USAGE_LIMIT"],["unknown","UNKNOWN_LIMIT"]]){
  const f=fixture(),a=await f.ready();const result=await f.s.observeContinuationFixture(A,a.id,f.sample(4,4502,{limit:true,limitKind:kind}));assert.equal(result.reason,reason);
  await assert.rejects(f.reserve(a),/INVALID_TRANSITION/);assert.equal((await f.s.status(A,a.id)).count,0);
 }
 const g=fixture(),a=await g.ready();for(const invalid of [{limit:false,limitKind:"length"},{limit:true,limitKind:null},{limit:false,limitKind:undefined}])await assert.rejects(g.s.observeContinuationFixture(A,a.id,g.sample(4,4502,invalid)),/INVALID_OBSERVATION/);
});
test("R07 verified elapsed time blocks fixture reservation at threshold; gap and pause never count",async()=>{
 const f=fixture(),policy={...defaultSettings().rollover,enabled:true,time:true,seconds:6};
 const a=await f.s.start(A,await f.config(A,"confirm",10,policy));
 await f.s.observeContinuationFixture(A,a.id,f.sample(1,0));await f.s.observeContinuationFixture(A,a.id,f.sample(2,1500));await f.s.observeContinuationFixture(A,a.id,f.sample(3,4500));
 assert.equal((await f.s.status(A,a.id)).segmentActiveMs,4500);
 const decision=await f.s.observeContinuationFixture(A,a.id,f.sample(4,6000));assert.equal(decision.ready,false);assert.deepEqual(decision.rollover.reasons,["TIME"]);
 await assert.rejects(f.s.reserveContinuationFixture(A,a.id,{observation:f.sample(5,6001),expectedText:a.text,confirmed:true,reviewedSequence:4}),/ROLLOVER_REQUIRED/);
 assert.equal((await f.s.status(A,a.id)).count,0);
 await f.s.pause(A,a.id);await f.s.resume(A,a.id,true);await f.s.observeContinuationFixture(A,a.id,f.sample(6,100000));assert.equal((await f.s.status(A,a.id)).segmentActiveMs,6001);
 await f.s.observeContinuationFixture(A,a.id,f.sample(7,172900000));assert.equal((await f.s.status(A,a.id)).segmentActiveMs,6001);
});
test("R07 known length requires explicit handoff and resets active duration, not total",async()=>{
 const f=fixture(),policy={...defaultSettings().rollover,enabled:true,time:true,seconds:100};
 const a=await f.s.start(A,await f.config(A,"confirm",10,policy),"normal");
 await f.s.observeContinuationFixture(A,a.id,f.sample(1,0));await f.s.observeContinuationFixture(A,a.id,f.sample(2,1500));
 await f.s.observeContinuationFixture(A,a.id,f.sample(3,4500,{limit:true,limitKind:"length"}));
 const stopped=await f.s.status(A,a.id);assert.equal(stopped.segmentActiveMs,1500);
 const conf={scope:"normal",excluded:["chatgpt:"+A.conversationId],confirmed:true,safeState:true,revision:(await f.store.read()).revision,limitKind:"length"};
 const b=await f.s.reserveRollover(A,a.id,conf);
 const moved=await f.s.transferRollover(A,a.id,B,{scope:"normal",operationId:b.rolloverPending.id,confirmed:true,newChat:true,contextReady:true,safeState:true,revision:(await f.store.read()).revision});
 assert.equal(moved.segmentActiveMs,0);assert.equal(moved.count,0);assert.equal(moved.phase,"PAUSED");
});

test("R06 completion gap requires fresh stable samples before counting",async()=>{
 const f=fixture(),a=await f.ready(A,"auto",1),op=await f.reserve(a,A,{confirmed:false});
 await f.s.deliveryContinuationFixture(A,f.delivered(op));await f.s.deliveryContinuationFixture(A,f.started(op));
 await f.s.deliveryContinuationFixture(A,f.completed(op));
 const delayed=await f.s.deliveryContinuationFixture(A,f.completed(op,8,65000));
 assert.equal(delayed.stage,"STABILIZING");assert.equal((await f.s.status(A,a.id)).count,0);
 const done=await f.s.deliveryContinuationFixture(A,f.completed(op,9,66500));assert.equal(done.count,1);assert.equal(done.phase,"COMPLETE");
});
test("R07 verified delivery samples count duration but not extra work turns",async()=>{
 const f=fixture(),policy={...defaultSettings().rollover,enabled:true,time:true,seconds:20};
 const a=await f.s.start(A,await f.config(A,"auto",2,policy));
 await f.s.observeContinuationFixture(A,a.id,f.sample(1,0));await f.s.observeContinuationFixture(A,a.id,f.sample(2,1500));await f.s.observeContinuationFixture(A,a.id,f.sample(3,4500));
 const op=await f.reserve(a,A,{confirmed:false});
 await f.s.deliveryContinuationFixture(A,f.delivered(op));await f.s.deliveryContinuationFixture(A,f.started(op));await f.s.deliveryContinuationFixture(A,f.completed(op));
 const done=await f.s.deliveryContinuationFixture(A,f.completed(op,8,6500));assert.equal(done.count,1);assert.equal(done.segmentActiveMs,6301); // unready user delivery excludes adjacent intervals
});
