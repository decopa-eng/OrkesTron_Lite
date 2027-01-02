import test from "node:test";
import assert from "node:assert/strict";
import {createFeatureGate,FEATURE_KEY,CONFIRMED_KEY} from "../src/services/feature-gate.js";

const modes=[["automatic",FEATURE_KEY],["confirmed",CONFIRMED_KEY]];
const malformed=field=>[
 Object.assign([], {version:1,[field]:true}),
 Object.assign(Object.create({[field]:true}),{version:1,extra:true}),
 Object.assign(Object.create({version:1}),{[field]:true,extra:true})
];

test("AUD-04 feature preference rejects malformed records on initialization",async()=>{
 for(const [field,key] of modes)for(const record of malformed(field)){
  const gate=createFeatureGate({field,area:{async get(){return {[key]:record}}}});
  assert.equal((await gate.status())[field],false);
 }
});

test("AUD-04 malformed change immediately revokes the local preference",async()=>{
 for(const [field,key] of modes)for(const record of malformed(field)){
  let revoked=0;
  const gate=createFeatureGate({field,area:{async get(){return {[key]:{version:1,[field]:true}}}},onDisable:()=>{revoked++}});
  assert.equal((await gate.status())[field],true);
  gate.changed(record);
  assert.equal(gate.enabled(),false);
  assert.equal(revoked,1);
 }
});

test("AUD-04 exact plain and null-prototype preferences remain compatible",async()=>{
 for(const [field,key] of modes)for(const record of [{version:1,[field]:false},{version:1,[field]:true},Object.assign(Object.create(null),{version:1,[field]:true})]){
  const gate=createFeatureGate({field,area:{async get(){return {[key]:record}}}});
  assert.equal((await gate.status())[field],record[field]);
 }
});
