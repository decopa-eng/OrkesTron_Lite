import test from "node:test";
import assert from "node:assert/strict";
import {clockSample,waitState} from "../src/core/session-clock.js";
import {sessionRecord,transition,restartRecord,stopRecord} from "../src/core/session-record.js";
import {settings,defaultSettings} from "../src/core/settings-schema.js";
const s={mono:1000,wall:10000},t={mono:6000,wall:15000},changed={status:"CLOCK_CHANGED",remainingMs:0};
const ready={id:"master",text:"Original",phase:"READY",reason:"NONE",pending:null};
test("AUD-02 invalid clock snapshots never produce READY or nonfinite delay",()=>{
 for(const bad of [null,{}, {mono:NaN,wall:10000},{mono:Infinity,wall:10000},{mono:-1,wall:10000},{mono:"1000",wall:10000},{mono:1000,wall:NaN}]){
  assert.deepEqual(waitState(bad,t,5),changed);assert.deepEqual(waitState(s,bad,5),changed);
 }
 for(const delay of [-1,1,2,301,NaN,Infinity,"5",3.5])assert.deepEqual(waitState(s,t,delay),changed);
 assert.deepEqual(waitState({mono:0,wall:-Number.MAX_VALUE},{mono:Number.MAX_VALUE,wall:Number.MAX_VALUE},5),changed);
});
test("AUD-02 finite local wait boundary and clock jump semantics remain intact",()=>{
 assert.deepEqual(clockSample({monotonic:()=>1000,wall:()=>10000}),s);
 assert.throws(()=>clockSample({monotonic:()=>NaN,wall:()=>10000}),/CLOCK_CHANGED/);
 assert.deepEqual(waitState(s,{mono:5999,wall:14999},5),{status:"WAITING",remainingMs:1});
 assert.deepEqual(waitState(s,t,5),{status:"READY",remainingMs:0});
 assert.deepEqual(waitState(s,{mono:6000,wall:17001},5),changed);
 assert.deepEqual(waitState(s,{mono:999,wall:9999},5),changed);
});
test("AUD-02 internal zero-delay sentinel keeps clock checks, persisted settings remain strict",()=>{
 assert.deepEqual(waitState(s,s,0),{status:"READY",remainingMs:0});
 assert.deepEqual(waitState(s,{mono:s.mono,wall:s.wall+2001},0),changed);
 assert.deepEqual(waitState(s,{mono:NaN,wall:s.wall},0),changed);
 assert.throws(()=>settings({...defaultSettings(),delaySeconds:0}),/INVALID_NUMBER/);
});
test("AUD-02 session record rejects unsafe counts and limits before transition",()=>{
 for(const count of [-1,NaN,Infinity,0.5,"0",Number.MAX_SAFE_INTEGER+1])assert.throws(()=>sessionRecord(ready,count,5),/INVALID_SESSION/);
 for(const limit of [0,-1,NaN,Infinity,5.5,"5",Number.MAX_SAFE_INTEGER+1])assert.throws(()=>sessionRecord(ready,0,limit),/INVALID_SESSION/);
 const cp={count:0,settings:{turnLimit:5},session:ready};
 assert.throws(()=>transition(cp,"READY","NONE",null,-1),/INVALID_SESSION/);
 assert.equal(restartRecord(cp).session.phase,"PAUSED");assert.equal(stopRecord(cp).session.phase,"STOPPED");
 const max=Number.MAX_SAFE_INTEGER;assert.deepEqual(sessionRecord({...ready,phase:"COMPLETE"},max,max),{...ready,phase:"COMPLETE"});
});
