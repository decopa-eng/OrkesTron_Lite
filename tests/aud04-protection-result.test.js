import test from "node:test";
import assert from "node:assert/strict";
import {createHandler} from "../src/services/messaging.js";
import {createProtection,PROTECTION_KEY} from "../src/services/protection.js";
const url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url};
const handler=protection=>createHandler({settingsStore:{},protection,extensionId:"test",allowedUrls:[url]});
const call=(h,type,fields={})=>h({version:1,type:"ui.protection."+type,...fields},sender);
test("AUD-04 missing or denied protection cannot report a successful mutation",async()=>{
 const h=handler(undefined);
 assert.equal((await call(h,"status")).ok,true);
 for(const enabled of [true,false])assert.equal((await call(h,"set",{enabled})).error,"PROTECTION_UNAVAILABLE");
 assert.equal((await call(h,"set",{enabled:"yes"})).error,"INVALID_BOOLEAN");
 const denied=handler({setEnabled:async()=>({enabled:false,protectedTabs:0,powerStatus:"UNAVAILABLE",fault:null})});
 const r=await call(denied,"set",{enabled:true});assert.equal(r.ok,false);assert.equal(r.data.enabled,false);
});
test("AUD-04 protection storage failure reports error with fenced snapshot; recovered opt-out is not rejected by historical fault",async()=>{
 const area=()=>{const db={};return {db,async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}}};
 const local=area(),session=area(),p=createProtection({local,session,makeId:()=>"epoch",sessions:{async list(){return []}},permissions:{async contains(){return true}},power:{requestKeepAwake(){},releaseKeepAwake(){}}}),h=handler(p);
 assert.equal((await call(h,"set",{enabled:true})).ok,true);
 const set=local.set;local.set=async v=>{if(v[PROTECTION_KEY]?.enabled===false)throw Error("private");return set(v)};
 const r=await call(h,"set",{enabled:false});assert.equal(r.ok,false);assert.equal(r.error,"PROTECTION_STORAGE_ERROR");assert.equal(r.data.enabled,false);assert.equal(local.db[PROTECTION_KEY].enabled,true);
 local.set=set;const recovered=await call(h,"set",{enabled:false});assert.equal(recovered.ok,true);assert.equal(local.db[PROTECTION_KEY].enabled,false);
});
test("AUD-04 unverified release and unavailable native request are not successes",async()=>{
 for(const [powerStatus,enabled,error] of [["RELEASE_UNVERIFIED",false,"POWER_RELEASE_UNVERIFIED"],["UNAVAILABLE",true,"PROTECTION_UNAVAILABLE"]]){
  const h=handler({setEnabled:async()=>({enabled,protectedTabs:0,powerStatus,fault:null})});const r=await call(h,"set",{enabled});assert.equal(r.ok,false);assert.equal(r.error,error);assert.equal(r.data.powerStatus,powerStatus);
 }
 const h=handler({setEnabled:async()=>({enabled:true,protectedTabs:0,powerStatus:"OFF",fault:"PROTECTION_STORAGE_ERROR"})});
 assert.equal((await call(h,"set",{enabled:true})).ok,true);
});
