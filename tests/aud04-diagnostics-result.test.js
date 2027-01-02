import test from "node:test";
import assert from "node:assert/strict";
import {createHandler} from "../src/services/messaging.js";
import {createDiagnostics} from "../src/services/diagnostics.js";
const key="ol.diagnostics.v1",url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url};
const handler=diagnostics=>createHandler({settingsStore:{},diagnostics,extensionId:"test",allowedUrls:[url]});
const request=(h,type,fields={})=>h({version:1,type:"ui.diagnostics."+type,...fields},sender);
test("AUD-04 unavailable diagnostics status is readable but actions are not successful",async()=>{
 for(const d of [undefined,createDiagnostics({area:{async get(){throw Error("private")}},version:"test"})]){
  const h=handler(d);
  assert.equal((await request(h,"status")).data.unavailable,true);
  for(const [type,fields] of [["set",{enabled:true}],["clear",{}],["export",{}]])assert.deepEqual(await request(h,type,fields),{ok:false,error:"DIAGNOSTICS_UNAVAILABLE"});
  assert.deepEqual(await request(h,"set",{enabled:"yes"}),{ok:false,error:"INVALID_BOOLEAN"});
 }
});
test("AUD-04 rejected diagnostics writes preserve records and do not report success",async()=>{
 let stored={enabled:false,events:[{code:"CONNECTION_LOST",at:1000}]},reject=true;
 const d=createDiagnostics({area:{async get(){return {[key]:structuredClone(stored)}},async set(v){if(reject)throw Error("private");stored=structuredClone(v[key])}},clock:()=>1000,version:"test"}),h=handler(d);
 assert.deepEqual(await request(h,"set",{enabled:true}),{ok:false,error:"DIAGNOSTICS_UNAVAILABLE"});
 assert.deepEqual(await request(h,"clear"),{ok:false,error:"DIAGNOSTICS_UNAVAILABLE"});
 assert.deepEqual((await request(h,"status")).data,{enabled:false,count:1});
 assert.equal(stored.events.length,1);
 reject=false;
 assert.deepEqual(await request(h,"clear"),{ok:true,data:{enabled:false,count:0}});
 assert.deepEqual((await request(h,"export")).data,{version:"test",events:[]});
});
