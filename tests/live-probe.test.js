import test from "node:test";
import assert from "node:assert/strict";
import {createLiveProbe,readLiveControls} from "../src/adapters/chatgpt/live-probe.js";
const id="00000000-0000-0000-0000-000000000001",key="chatgpt:"+id;
function fixture(){
 let granted=true,after=false,calls=0,result={state:"GENERATING_HINT"};
 const row={tabId:1,windowId:1,scope:"normal",identity:{conversationId:id}};
 const probe=createLiveProbe({adapter:{async resolve(tabId,k){assert.equal(tabId,1);assert.equal(k,key);return {...row,scope:after?"g-p-other":row.scope}}},permissions:{async contains(v){assert.deepEqual(v,{permissions:["scripting"]});return granted}},execute:async config=>{calls++;assert.deepEqual(config.target,{tabId:1,frameIds:[0]});assert.equal(config.world,"ISOLATED");assert.equal(config.func,readLiveControls);assert.deepEqual(config.args,[{path:"/c/"+id}]);return [{frameId:0,result}]}});
 return {probe,deny:()=>granted=false,move:()=>after=true,setResult:r=>result=r,calls:()=>calls};
}
test("live probe explicitly requests one isolated snapshot, returns no authority",async()=>{
 const f=fixture();assert.deepEqual(await f.probe(1,key),{state:"GENERATING_HINT",authority:"NONE"});assert.equal(f.calls(),1);
 f.setResult({state:"UNKNOWN",secret:"x"});await assert.rejects(f.probe(1,key),/LIVE_PROBE_UNAVAILABLE/);
 f.deny();await assert.rejects(f.probe(1,key),/PERMISSION_DENIED/);assert.equal(f.calls(),2);
});
test("live probe rejects changed target scope and foreign document before interpreting controls",async()=>{
 let n=0;const probe=createLiveProbe({adapter:{async resolve(){return {scope:++n===1?"normal":"g-p-other",windowId:1,identity:{conversationId:id}}}},permissions:{async contains(){return true}},execute:async()=>[{frameId:0,result:{state:"SEND_CONTROL_ENABLED"}}]});
 await assert.rejects(probe(1,key),/IDENTITY_CHANGED/);
 const doc={get readyState(){throw Error("must not inspect foreign document")}};
 assert.deepEqual(readLiveControls({path:"/c/"+id},doc,{origin:"https://example.com",pathname:"/c/"+id}),{state:"UNKNOWN"});
});
