import test from "node:test";
import assert from "node:assert/strict";
import {createFeatureGate,FEATURE_KEY} from "../src/services/feature-gate.js";
function fixture(){let record,revoked=0,bad=false;const area={async get(){return {[FEATURE_KEY]:structuredClone(record)}},async set(v){if(!bad)record=structuredClone(v[FEATURE_KEY])}};const gate=createFeatureGate({area,onDisable:()=>{revoked++}});return {gate,area,revoked:()=>revoked,bad:()=>bad=true,put:r=>record=r}}
test("feature preference defaults off and explicit permission attestation is required",async()=>{
 const f=fixture();assert.equal(f.gate.enabled(),false);assert.equal((await f.gate.status()).automatic,false);
 await assert.rejects(f.gate.set(true,false),/SESSION_CONFIRMATION_REQUIRED/);
 await f.gate.set(true,true);assert.equal(f.gate.enabled(),true);
 const reload=createFeatureGate({area:f.area});assert.equal(reload.enabled(),false);assert.equal((await reload.status()).automatic,true);
 const pending=f.gate.set(false,false);assert.equal(f.gate.enabled(),false);assert.equal(f.revoked(),1);await pending;
 assert.equal((await createFeatureGate({area:f.area}).status()).automatic,false);
});
test("invalid record, silent write and external revoke fail closed",async()=>{
 const f=fixture();f.put({version:1,automatic:true,extra:true});assert.equal((await f.gate.status()).automatic,false);
 f.bad();await assert.rejects(f.gate.set(true,true),/WRITE_UNVERIFIED/);assert.equal(f.gate.enabled(),false);
 const g=fixture();await g.gate.set(true,true);g.gate.changed(null);assert.equal(g.gate.enabled(),false);g.gate.changed({version:1,automatic:true});assert.equal(g.gate.enabled(),false);
});
test("disable queued behind enable cannot leave a transient enabled gate",async()=>{
 const f=fixture();const on=f.gate.set(true,true),off=f.gate.set(false,false);await on;assert.equal(f.gate.enabled(),false);await off;assert.equal(f.gate.enabled(),false);
});
