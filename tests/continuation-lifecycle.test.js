import test from "node:test";
import assert from "node:assert/strict";
import {initialLifecycle,observeLifecycle,reserveLifecycle} from "../src/core/continuation-lifecycle.js";
const sample=(ms,extra={})=>({mono:ms,wall:100000+ms,generating:false,ready:true,suspended:false,role:"assistant",turn:"turn-a",...extra});
const step=(s,ms,extra)=>observeLifecycle(s,sample(ms,extra),3);
function ready(){let s=step(initialLifecycle(),0);s=step(s,1500);s=step(s,4500);assert.equal(s.phase,"READY");return s}
test("baseline 5.3.0 completion stability and countdown; no stale grant after long background gap",()=>{
 for(const gap of [60000,3600000,86400000]){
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
 const sent=reserveLifecycle(ready());
 assert.throws(()=>reserveLifecycle(sent),/INVALID_TRANSITION/);
 assert.equal(step(sent,3600000).phase,"INTERVENTION");
 let s=step(sent,4600,{generating:true});assert.equal(s.phase,"OBSERVE");
 s=step(s,4700);assert.equal(s.phase,"OBSERVE");
 s=step(s,4800,{turn:"turn-b"});assert.equal(s.phase,"STABILIZING");
 s=step(s,6300,{turn:"turn-b"});assert.equal(s.phase,"COUNTDOWN");
 s=step(s,9300,{turn:"turn-b"});assert.equal(s.phase,"READY");
});
