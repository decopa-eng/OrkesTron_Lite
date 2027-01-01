import test from "node:test";
import assert from "node:assert/strict";
import {createLiveProbe,readLiveControls,compareLiveControls} from "../src/adapters/chatgpt/live-probe.js";
const id="00000000-0000-0000-0000-000000000001",key="chatgpt:"+id,origin="https://chatgpt.com",docId="document-1";
function fixture(){
 let granted=true,ms=0,wall=0,results=[],calls=[],row={tabId:1,windowId:1,origin,scope:"normal",identity:{conversationId:id}},onDelay=()=>{};
 const probe=createLiveProbe({adapter:{async resolve(tabId,k){assert.equal(tabId,1);assert.equal(k,key);return {...row}}},permissions:{async contains(v){assert.deepEqual(v,{permissions:["scripting"]});return granted}},delay:async n=>{ms+=n;wall+=n;await onDelay()},clock:{monotonic:()=>ms,wall:()=>wall},execute:async config=>{calls.push(config);assert.equal(config.world,"ISOLATED");assert.equal(config.func,readLiveControls);assert.deepEqual(config.args,[{origin,path:"/c/"+id}]);return [results.shift()??{frameId:0,documentId:docId,result:{state:"GENERATING_HINT"}}]}});
 return {probe,calls,deny:()=>granted=false,move:change=>Object.assign(row,change),setResults:r=>results=[...r],setDelay:fn=>onDelay=fn,gap:n=>{ms+=n;wall+=n},drift:n=>wall+=n};
}
test("live probe pins two samples to the exact top document; result is not authority",async()=>{
 const f=fixture();assert.deepEqual(await f.probe(1,key),{state:"GENERATING_HINT",observation:"MATCHING_SAMPLES",authority:"NONE"});
 assert.deepEqual(f.calls.map(x=>x.target),[{tabId:1,frameIds:[0]},{tabId:1,documentIds:[docId]}]);
 f.setResults([{frameId:0,documentId:docId,result:{state:"UNKNOWN",secret:"x"}}]);await assert.rejects(f.probe(1,key),/LIVE_PROBE_UNAVAILABLE/);
 f.deny();await assert.rejects(f.probe(1,key),/PERMISSION_DENIED/);assert.equal(f.calls.length,3);
});
test("live probe rejects same-URL document replacement, origin or scope change and missing document ID",async()=>{
 const f=fixture();
 f.setResults([{frameId:0,documentId:docId,result:{state:"GENERATING_HINT"}},{frameId:0,documentId:"document-2",result:{state:"SEND_CONTROL_ENABLED"}}]);
 await assert.rejects(f.probe(1,key),/IDENTITY_CHANGED/);
 for(const change of [{scope:"g-p-other"},{origin:"https://chat.openai.com"},{windowId:2}]){
  const g=fixture();g.setDelay(()=>g.move(change));await assert.rejects(g.probe(1,key),/IDENTITY_CHANGED/);assert.equal(g.calls.length,1);
 }
 const g=fixture();g.setResults([{frameId:0,result:{state:"UNKNOWN"}}]);await assert.rejects(g.probe(1,key),/LIVE_PROBE_UNAVAILABLE/);
 const doc={get readyState(){throw Error("must not inspect foreign document")}};
 assert.deepEqual(readLiveControls({origin,path:"/c/"+id},doc,{origin:"https://chat.openai.com",pathname:"/c/"+id}),{state:"UNKNOWN"});
});
test("control changes are hints; delayed or clock-shifted observations are unknown",async()=>{
 assert.deepEqual(compareLiveControls("GENERATING_HINT","SEND_CONTROL_DISABLED",1500,1500),{state:"SEND_CONTROL_DISABLED",observation:"GENERATION_CONTROL_CHANGED",authority:"NONE"});
 for(const [mono,wall] of [[1499,1499],[5001,5001],[1500,4000],[1500,-1]])assert.equal(compareLiveControls("GENERATING_HINT","SEND_CONTROL_ENABLED",mono,wall).state,"UNKNOWN");
 const f=fixture();f.setDelay(()=>f.gap(60000));assert.equal((await f.probe(1,key)).state,"UNKNOWN");
 const g=fixture();g.setDelay(()=>g.drift(5000));assert.equal((await g.probe(1,key)).observation,"UNKNOWN");
});
test("probe invalidation, revocation and duplicate requests do not leave an active grant",async()=>{
 const f=fixture();f.setDelay(()=>f.probe.invalidate(1));await assert.rejects(f.probe(1,key),/IDENTITY_CHANGED/);assert.equal(f.calls.length,1);
 f.setDelay(()=>{});assert.equal((await f.probe(1,key)).authority,"NONE");
 const g=fixture();g.setDelay(()=>g.deny());await assert.rejects(g.probe(1,key),/PERMISSION_DENIED/);
 const h=fixture();let entered,release;const ready=new Promise(r=>entered=r),gate=new Promise(r=>release=r);h.setDelay(async()=>{entered();await gate});
 const pending=h.probe(1,key);await ready;await assert.rejects(h.probe(1,key),/LIVE_PROBE_UNAVAILABLE/);h.probe.invalidate();release();await assert.rejects(pending,/IDENTITY_CHANGED/);
});
