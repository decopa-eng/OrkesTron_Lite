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
 async function config(identity,mode,turnLimit=2){await store.saveChat(identity,{...defaultSettings(),mode,turnLimit,delaySeconds:3},false);const p=await library.preview("OP-01","tr","continue");return {expectedText:p.text,revision:p.revision,confirmed:true,language:"tr"}}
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
