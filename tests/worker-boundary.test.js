import test from "node:test";
import assert from "node:assert/strict";
import {BOUNDARY_KEY,validBoundary,matchBoundary,createBoundaryJournal} from "../src/services/worker-boundary.js";
const key="chatgpt:00000000-0000-0000-0000-000000000001";
const record=()=>({key,id:"master",count:1,limit:3,delay:5,binding:{tabId:1,key,id:"master",documentId:"doc-1",origin:"https://chatgpt.com",scope:"normal",windowId:1,turn:"assistant-1",user:"user-1"},since:{mono:10000,wall:20000}});
const checkpoint=()=>({chatKey:key,count:1,settings:{mode:"auto",turnLimit:3,delaySeconds:5,rollover:{enabled:false}},transfer:{scope:"normal",pending:null},session:{id:"master",phase:"WAITING",pending:null}});
const area=()=>{const db={};let silent=false;return {db,silent:()=>silent=true,async get(k){return {[k]:structuredClone(db[k])}},async set(v){if(!silent)Object.assign(db,structuredClone(v))}}};
test("R08 safe worker boundary is strict metadata, not pending send or prompt",()=>{
 const r=record(),cp=checkpoint(),now={mono:15000,wall:25000};
 assert.ok(validBoundary(r));assert.ok(matchBoundary(r,cp,now));
 assert.ok(matchBoundary(r,{...cp,session:{...cp.session,phase:"READY"}},now));
 for(const v of [{...r,text:"prompt"},{...r,count:0},{...r,count:3},{...r,binding:{...r.binding,key:"other"}},{...r,binding:{...r.binding,documentId:""}},{...r,binding:{...r.binding,origin:"https://other.invalid"}}])assert.equal(validBoundary(v),false);
 for(const v of [{...cp,count:2},{...cp,session:{...cp.session,phase:"AWAITING_EVIDENCE",pending:"op"}},{...cp,session:{...cp.session,phase:"PAUSED"}},{...cp,transfer:{scope:"g-p-other",pending:null}},{...cp,transfer:{scope:"normal",pending:{id:"handoff"}}}])assert.equal(matchBoundary(r,v,now),false);
 for(const gap of [3600000,86400000,259200000])assert.equal(matchBoundary(r,cp,{mono:r.since.mono+gap,wall:r.since.wall+gap}),false);
 assert.equal(matchBoundary(r,cp,{mono:15000,wall:35000}),false);
});
test("R08 browser session journal survives worker recreation but not new browser session; checked consume is single-use",async()=>{
 const storage=area(),r=record();await createBoundaryJournal(storage).save(r);
 const next=createBoundaryJournal(storage);assert.deepEqual(await next.list(),[r]);
 await next.consume(r);assert.deepEqual(await createBoundaryJournal(storage).list(),[]);
 await assert.rejects(next.consume(r),/EVIDENCE_STALE/);
 assert.deepEqual(await createBoundaryJournal(area()).list(),[]);
});
test("R08 journal exact revoke and failed readback leave no reusable grant in current writer",async()=>{
 const storage=area(),j=createBoundaryJournal(storage),r=record();await j.save(r);
 await j.revoke({key,id:"stale"});assert.equal((await j.list()).length,1);
 await j.revoke({tabId:1,id:r.id});assert.equal((await j.list()).length,0);
 await j.save(r);storage.silent();await assert.rejects(j.consume(r),/EVIDENCE_STALE/);
 await assert.rejects(j.list(),/EVIDENCE_STALE/);
 const bad=area();bad.db[BOUNDARY_KEY]={version:1,records:[{...r,grant:2}]};
 await assert.rejects(createBoundaryJournal(bad).list(),/EVIDENCE_STALE/);
});

test("R08 boundary journal captures immutable input at invocation, not after queued storage reads",async()=>{
 const storage=area(),j=createBoundaryJournal(storage),r=record(),expected=structuredClone(r);
 const saved=j.save(r);r.binding.turn="changed";r.count=2;
 await saved;assert.deepEqual(await j.list(),[expected]);
 const ticket=structuredClone(expected),consumed=j.consume(ticket);ticket.binding.documentId="changed";
 await consumed;assert.deepEqual(await j.list(),[]);
});
test("R08 conflicting tab or document ownership is rejected on save and recovery",async()=>{
 const original=record(),key2="chatgpt:00000000-0000-0000-0000-000000000002";
 const second={...record(),key:key2,id:"other",binding:{...original.binding,key:key2,id:"other",tabId:2,documentId:"doc-2"}};
 for(const binding of [{...second.binding,tabId:1},{...second.binding,documentId:"doc-1"}]){
  const storage=area(),j=createBoundaryJournal(storage),bad={...second,binding};
  await j.save(original);await assert.rejects(j.save(bad),/EVIDENCE_STALE/);
  assert.deepEqual(await createBoundaryJournal(storage).list(),[original]);
  storage.db[BOUNDARY_KEY]={version:1,records:[original,bad]};
  await assert.rejects(createBoundaryJournal(storage).list(),/EVIDENCE_STALE/);
 }
 const storage=area(),j=createBoundaryJournal(storage);
 await j.save(original);await j.save(second);assert.deepEqual(await j.list(),[original,second]);
});
