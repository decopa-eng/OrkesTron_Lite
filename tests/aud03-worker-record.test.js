import test from "node:test";
import assert from "node:assert/strict";
import {BOUNDARY_KEY,createBoundaryJournal} from "../src/services/worker-boundary.js";
const key="chatgpt:00000000-0000-0000-0000-000000000001";
const record=()=>({key,id:"master",count:1,limit:3,delay:5,binding:{tabId:1,key,id:"master",documentId:"doc-1",origin:"https://chatgpt.com",scope:"normal",windowId:1,turn:"assistant-1",user:"user-1"},since:{mono:10000,wall:20000}});
function area(records=[],corrupt=false){
 let stored={version:1,records};
 return {async get(){return {[BOUNDARY_KEY]:structuredClone(stored)}},async set(v){stored=structuredClone(v[BOUNDARY_KEY]);if(corrupt)stored.records.length++}};
}
test("AUD-03 journal rejects sparse record arrays before returning them",async()=>{
 for(const rows of [Array(1),[record(),,],Object.assign(Array(1),{extra:true}),Object.assign([record()],{extra:true})]){
  const j=createBoundaryJournal(area(rows));
  await assert.rejects(j.list(),/EVIDENCE_STALE/);
  await assert.rejects(j.list(),/EVIDENCE_STALE/);
 }
});
test("AUD-03 journal rejects readback with a changed array length",async()=>{
 const j=createBoundaryJournal(area([],true));
 await assert.rejects(j.save(record()),/EVIDENCE_STALE/);
 await assert.rejects(j.list(),/EVIDENCE_STALE/);
});
test("AUD-03 dense journal records retain save, recreation, consume and revoke semantics",async()=>{
 const storage=area(),r=record();
 await createBoundaryJournal(storage).save(r);
 const j=createBoundaryJournal(storage);
 assert.deepEqual(await j.list(),[r]);
 await j.consume(r);assert.deepEqual(await j.list(),[]);
 await j.save(r);await j.revoke({key,id:r.id});assert.deepEqual(await j.list(),[]);
});
