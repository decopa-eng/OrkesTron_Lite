import test from "node:test";
import assert from "node:assert/strict";
import {initialLifecycle,observeLifecycle,reserveLifecycle} from "../src/core/continuation-lifecycle.js";
const sample=(ms,extra={})=>({mono:ms,wall:100000+ms,generating:false,ready:true,suspended:false,role:"assistant",turn:"turn-a",...extra});
const step=(s,ms,extra)=>observeLifecycle(s,sample(ms,extra),3);
function ready(){let s=step(initialLifecycle(),0);s=step(s,1500);s=step(s,4500);assert.equal(s.phase,"READY");return s}
test("baseline 5.3.0 completion stability and countdown; no stale grant after long background gap",()=>{
 for(const gap of [60000,3600000,86400000,259200000]){
  const first=ready(),woke=step(first,4500+gap);assert.equal(woke.phase,"OBSERVE");assert.equal(woke.deadline,null);
  let next=step(woke,4600+gap);assert.equal(next.phase,"STABILIZING");
  next=step(next,6100+gap);assert.equal(next.phase,"COUNTDOWN");
  next=step(next,9100+gap);assert.equal(next.phase,"READY");
 }
});
test("generation restart, unknown state, draft/control unready and clock shift revoke countdown",()=>{
 for(const extra of [{generating:true},{role:"unknown"},{ready:false},{turn:""},{wall:400000}]){
  assert.equal(step(ready(),4600,extra).phase,"OBSERVE");
 }
 assert.equal(step(ready(),4600,{suspended:true}).phase,"OBSERVE");
});
test("reservation never repeats old assistant turn; suspended in-flight needs review",()=>{
 const sent=reserveLifecycle(ready(),sample(4501),3);
 assert.throws(()=>reserveLifecycle(sent,sample(4502),3),/INVALID_TRANSITION/);
 assert.equal(step(sent,3600000).phase,"INTERVENTION");
 let s=step(sent,4600,{generating:true});assert.equal(s.phase,"IN_FLIGHT");
 s=step(s,4700);assert.equal(s.phase,"IN_FLIGHT");
 s=step(s,4800,{turn:"turn-b"});assert.equal(s.phase,"STABILIZING");
 s=step(s,6300,{turn:"turn-b"});assert.equal(s.phase,"COUNTDOWN");
 s=step(s,9300,{turn:"turn-b"});assert.equal(s.phase,"READY");
});

test("throttled one-minute cadence progresses only after a new stable sequence",()=>{
 let s=step(ready(),64500);assert.equal(s.phase,"OBSERVE");assert.equal(s.slow,true);
 s=step(s,124500);assert.equal(s.phase,"STABILIZING");
 s=step(s,184500);assert.equal(s.phase,"COUNTDOWN");
 s=step(s,244500);assert.equal(s.phase,"READY");
 const sent=reserveLifecycle(s,sample(244501),3);assert.equal(sent.phase,"IN_FLIGHT");
 assert.throws(()=>reserveLifecycle(s,sample(304500),3),/INVALID_TRANSITION/);
 assert.throws(()=>reserveLifecycle(s,sample(244501,{generating:true}),3),/INVALID_TRANSITION/);
});
test("missing response start becomes intervention, not a retry",()=>{
 let s=reserveLifecycle(ready(),sample(4501),3);
 s=step(s,64501,{role:"user",turn:"user-b",ready:false});
 assert.equal(s.phase,"INTERVENTION");
 assert.equal(step(s,66000,{turn:"turn-b"}).phase,"INTERVENTION");
});
