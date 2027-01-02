import test from "node:test";
import assert from "node:assert/strict";
import {defaultRollover,rolloverPolicy,firstSegment,segmentRecord,rolloverEstimate,activeElapsed,evaluateRollover,MAX_ACTIVE_SECONDS} from "../src/core/rollover-policy.js";
import {createSessions} from "../src/services/sessions.js";
import {createSettingsStore} from "../src/services/settings-store.js";
import {createCommandLibrary} from "../src/services/command-library.js";
import {defaultSettings} from "../src/core/settings-schema.js";
const policy={...defaultRollover(),enabled:true,turns:true,time:true};
const evaluate=(extra={})=>evaluateRollover({policy,count:10,goal:997,segment:firstSegment(),phase:"READY",verified:true,connected:true,permitted:true,draft:"empty",...extra});
test("R07 policy defaults, exact fields, safe integer estimates and bounds",()=>{
 assert.equal(defaultRollover().enabled,false);
 for(const bad of [0,-1,1.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>rolloverPolicy({...policy,turnInterval:bad}),/INVALID_NUMBER/);
 assert.throws(()=>rolloverPolicy({...policy,seconds:MAX_ACTIVE_SECONDS+1}),/INVALID_NUMBER/);
 assert.throws(()=>rolloverPolicy({...policy,extra:true}),/INVALID_RECORD/);
 assert.deepEqual(rolloverEstimate(997,10),{chats:100,rollovers:99,lastTurns:7});
 assert.deepEqual(rolloverEstimate(1000,10),{chats:100,rollovers:99,lastTurns:10});
 assert.deepEqual(rolloverEstimate(1,10),{chats:1,rollovers:0,lastTurns:1});
 assert.equal(rolloverEstimate(Number.MAX_SAFE_INTEGER,1).chats,Number.MAX_SAFE_INTEGER);
 assert.throws(()=>segmentRecord({index:1,startCount:1,activeMs:0},2),/INVALID_SESSION/);
});
test("R07 safety precedence, OR reasons, manual-only and no-progress guard",()=>{
 const r=evaluate({limitKind:"length",segment:{...firstSegment(),activeMs:21600000}});assert.equal(r.status,"DUE");assert.deepEqual(r.reasons,["LENGTH","TURNS","TIME"]);
 for(const e of [{halted:true},{limitKind:"quota"},{phase:"STOPPED"}])assert.equal(evaluate(e).status,"STOP");
 assert.equal(evaluate({limitKind:"unknown"}).status,"INTERVENTION");
 for(const e of [{generating:true},{draft:"occupied"},{connected:false},{permitted:false},{phase:"AWAITING_EVIDENCE"}])assert.equal(evaluate(e).status,"WAIT");
 assert.equal(evaluate({count:997}).status,"COMPLETE");
 assert.equal(evaluate({policy:defaultRollover()}).status,"DISABLED");
 const manualOnly={...policy,length:false,turns:false,time:false};
 assert.equal(evaluate({policy:manualOnly}).status,"NOT_DUE");assert.deepEqual(evaluate({policy:manualOnly,manual:true}).reasons,["MANUAL"]);
 assert.equal(evaluate({segment:{index:2,startCount:10,activeMs:21600000},limitKind:"length"}).status,"INTERVENTION");
});
test("R07 elapsed only verified consecutive active same-binding samples, saturates safely",()=>{
 const o=(mono,extra={})=>({mono,wall:10000+mono,active:true,verified:true,binding:"segment-a",...extra});
 let s=activeElapsed(firstSegment(),o(0),o(3000));assert.equal(s.activeMs,3000);
 for(const next of [o(100000),o(4000,{active:false}),o(4000,{verified:false}),o(4000,{binding:"new"}),o(4000,{wall:999999}),o(2000)])assert.deepEqual(activeElapsed(s,o(3000),next),s);
 const saturated=activeElapsed({...s,activeMs:Number.MAX_SAFE_INTEGER-1},o(0),o(1000));assert.equal(saturated.activeMs,Number.MAX_SAFE_INTEGER);
});
test("R07 current session holds immutable policy and one total; production cannot arm incomplete devir",async()=>{
 const db={},area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}};
 const store=createSettingsStore(area),library=createCommandLibrary(store);
 const identity={provider:"chatgpt",conversationId:"00000000-0000-0000-0000-000000000001",verified:true};
 await store.saveChat(identity,{...defaultSettings(),turnLimit:3,rollover:{...policy,turnInterval:1}},false);
 const p=await library.preview("OP-01","tr","continue"),config={expectedText:p.text,revision:p.revision,confirmed:true,language:"tr"};
 await assert.rejects(createSessions(store).start(identity,config),/ROLLOVER_UNAVAILABLE/);
 let i=0,ms=0;const s=createSessions(store,{syntheticEvidence:true,syntheticContinuation:true,makeId:()=>String(++i),clock:{monotonic:()=>ms,wall:()=>10000+ms}});
 const a=await s.start(identity,config);assert.equal(a.id,a.masterId);assert.equal(a.segmentCount,0);assert.equal(a.remainingTurns,3);
 const op=await s.reserveFixture(identity,a.id);const done=await s.completeFixture(identity,{...op,verified:true});assert.equal(done.count,1);assert.equal(done.segmentCount,1);assert.equal(done.remainingTurns,2);
 await store.saveChat(identity,{...defaultSettings(),turnLimit:90},false);ms=5000;
 await assert.rejects(s.reserveFixture(identity,a.id),/ROLLOVER_REQUIRED/);
 assert.equal((await s.status(identity,a.id)).settings.rollover.turnInterval,1);
});

test("R07 exact large estimates and forged policy or unbounded clock sample rejected",()=>{
 for(const interval of [2,3,7,10,51,1000,Number.MAX_SAFE_INTEGER-1]) {
  const goal=Number.MAX_SAFE_INTEGER,n=BigInt(goal),step=BigInt(interval),c=(n-1n)/step+1n;
  assert.deepEqual(rolloverEstimate(goal,interval),{chats:Number(c),rollovers:Number(c-1n),lastTurns:Number(n-(c-1n)*step)});
 }
 assert.throws(()=>rolloverPolicy(Object.assign(Object.create({inherited:true}),policy)),/INVALID_RECORD/);
 assert.throws(()=>activeElapsed(firstSegment(),null,null,{maxGapMs:86400000}),/INVALID_NUMBER/);
});

test("R08 verified length with disabled rollover requires intervention, never ordinary continuation",()=>{
 const disabled=defaultRollover();
 assert.equal(evaluate({policy:disabled,limitKind:"none"}).status,"DISABLED");
 assert.equal(evaluate({policy:disabled,limitKind:"length"}).status,"INTERVENTION");
 assert.deepEqual(evaluate({policy:disabled,limitKind:"length"}).reasons,["LENGTH"]);
 assert.equal(evaluate({policy:disabled,limitKind:"quota"}).status,"STOP");
 assert.equal(evaluate({policy:disabled,limitKind:"unknown"}).status,"INTERVENTION");
});
