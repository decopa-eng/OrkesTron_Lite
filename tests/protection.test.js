import test from "node:test";
import assert from "node:assert/strict";
import {createProtection,PROTECTION_KEY} from "../src/services/protection.js";
import {tabMetadata} from "../src/adapters/chatgpt/tabs.js";
const A="00000000-0000-0000-0000-000000000001",B="00000000-0000-0000-0000-000000000002";
const tab=(id,uuid,autoDiscardable=true)=>({id,windowId:1,url:"https://chatgpt.com/c/"+uuid,autoDiscardable,status:"complete"});
function fixture(){
 const rows=new Map([[1,tab(1,A)],[2,tab(2,B)],[3,{id:3,windowId:1,url:"https://example.com",autoDiscardable:true}]]);
 const state=[{id:"a",chatKey:"chatgpt:"+A,phase:"READY"},{id:"b",chatKey:"chatgpt:"+B,phase:"READY"}];
 let host=true,permit=true,seq=0;
 const makeArea=()=>{const db={};return {db,async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}}};
 const local=makeArea(),session=makeArea(),writes=[],powerCalls=[];
 const args={local,session,sessions:{async list(){return state}},tabs:{async get(id){if(!rows.has(id))throw Error("gone");return {...rows.get(id)}},async update(id,v){writes.push([id,v.autoDiscardable]);Object.assign(rows.get(id),v)}},permissions:{async contains(x){return x.origins?host:permit}},power:{requestKeepAwake(x){powerCalls.push(x)},releaseKeepAwake(){powerCalls.push("release")}},makeId:()=>String(++seq)};
 const open=()=>createProtection(args),p=open(),bind=(i)=>p.bind(tabMetadata(rows.get(i)),state[i-1]);
 return {p,open,bind,state,rows,local,session,writes,powerCalls,args,denyHost:()=>host=false,grantHost:()=>host=true,denyPower:()=>permit=false};
}
test("T07-06 selected ownership, independent release, preexisting false and external override",async()=>{
 const f=fixture();f.rows.get(2).autoDiscardable=false;
 await f.bind(1);await f.bind(2);assert.deepEqual(f.writes,[[1,false]]);
 assert.equal((await f.p.status()).protectedTabs,1);
 f.rows.get(1).autoDiscardable=true;await f.p.sync();await f.p.sync();assert.deepEqual(f.writes,[[1,false]]);
 f.state[0].phase="STOPPED";f.state[1].phase="STOPPED";await f.p.sync();
 assert.equal(f.rows.get(2).autoDiscardable,false);assert.equal(f.rows.get(3).autoDiscardable,true);
});
test("T07-06 stop and worker recreation restore only matching tab within browser session",async()=>{
 const f=fixture();await f.bind(1);await f.bind(2);f.state[0].phase="PAUSED";await f.p.sync();
 assert.deepEqual(f.writes,[[1,false],[2,false],[1,true]]);
 const next=f.open();await next.sync();assert.deepEqual(f.writes,[[1,false],[2,false],[1,true],[2,true]]);
 assert.equal((await next.status()).protectedTabs,0);
 const g=fixture();await g.bind(1);for(const k of Object.keys(g.session.db))delete g.session.db[k];
 const n=g.open();const r=await n.sync();assert.equal(r.fault,"TAB_RESTORE_UNVERIFIED");assert.deepEqual(g.writes,[[1,false]]);
});
test("T07-06 permission, navigation, closure and unsupported property",async()=>{
 const f=fixture();await f.bind(1);f.denyHost();assert.equal((await f.p.sync()).fault,"TAB_RESTORE_UNVERIFIED");
 assert.equal((await f.p.status()).protectedTabs,0);assert.deepEqual(f.writes,[[1,false]]);f.grantHost();await f.p.sync();assert.deepEqual(f.writes,[[1,false],[1,true]]);
 const g=fixture();await g.bind(1);g.rows.get(1).url="https://example.com";await g.p.sync();assert.deepEqual(g.writes,[[1,false]]);
 const h=fixture();await h.bind(1);h.rows.delete(1);await h.p.tabRemoved(1);assert.equal((await h.p.status()).protectedTabs,0);
 const j=fixture();delete j.rows.get(1).autoDiscardable;assert.equal((await j.bind(1)).fault,"TAB_PROTECTION_UNSUPPORTED");assert.equal(j.writes.length,0);
});
test("T07-07 opt-in shared system request, release on last active/permission/off and no restart arming",async()=>{
 const f=fixture();await f.bind(1);await f.bind(2);assert.ok(!f.powerCalls.includes("system"));
 await f.p.setEnabled(true);assert.equal(f.powerCalls.filter(x=>x==="system").length,1);
 f.state[0].phase="STOPPED";await f.p.sync();assert.equal(f.powerCalls.at(-1),"system");
 f.state[1].phase="PAUSED";await f.p.sync();assert.equal(f.powerCalls.at(-1),"release");
 f.state[1].phase="READY";await f.bind(2);assert.equal(f.powerCalls.at(-1),"system");
 f.denyPower();await f.p.sync();assert.equal(f.powerCalls.at(-1),"release");
 const p=f.open();await p.sync();assert.notEqual((await p.status()).powerStatus,"REQUESTED");
 const g=fixture();await g.bind(1);await g.p.setEnabled(true);await g.p.setEnabled(false);assert.equal(g.powerCalls.at(-1),"release");
 assert.equal(g.local.db[PROTECTION_KEY].enabled,false);
});
test("T07 protection emergency clears all owned tabs and system request",async()=>{
 const f=fixture();await f.bind(1);await f.bind(2);await f.p.setEnabled(true);
 await f.p.failSafe();assert.equal(f.rows.get(1).autoDiscardable,true);assert.equal(f.rows.get(2).autoDiscardable,true);assert.equal(f.powerCalls.at(-1),"release");
});

test("T07 protection ignores unrelated tab events and resolves optional power API lazily",async()=>{
 const f=fixture();await f.bind(1);let reads=0;
 const area={async get(k){return {[k]:undefined}},async set(){}};
 const calls=[];let api;
 const p=createProtection({tabs:{async get(){reads++;return tab(1,A)}},permissions:{async contains(){return true}},getPower:()=>api,local:f.local,session:f.session,sessions:{async list(){return f.state}}});
 await p.sync();const prior=reads;await p.tabChanged(3);await p.tabRemoved(3);assert.equal(reads,prior);
 await p.setEnabled(true);assert.equal((await p.status()).enabled,false);
 api={requestKeepAwake(x){calls.push(x)},releaseKeepAwake(){calls.push("release")}};
 await p.bind(tabMetadata(tab(1,A)),f.state[0]);await p.setEnabled(true);
 assert.equal(calls.at(-1),"system");api=undefined;await p.sync();assert.equal((await p.status()).powerStatus,"RELEASE_UNVERIFIED");
});

test("T10 protection lost storage acknowledgement is read back before native change",async()=>{
 const f=fixture();await f.p.sync();const original=f.local.set;let lose=true;
 f.local.set=async v=>{await original(v);if(lose){lose=false;throw Error("ack lost")}};
 await f.bind(1);assert.deepEqual(f.writes,[[1,false]]);
 f.state[0].phase="STOPPED";await f.p.sync();assert.deepEqual(f.writes,[[1,false],[1,true]]);
 assert.deepEqual(f.local.db[PROTECTION_KEY].leases,{});
});
test("T10 ambiguous system request retains release obligation until successful acknowledgement",async()=>{
 const f=fixture();let releaseFails=false;const calls=[];
 f.args.power={requestKeepAwake(){calls.push("request");releaseFails=true;throw Error("ack lost")},releaseKeepAwake(){calls.push("release");if(releaseFails)throw Error("release failed")}};
 const p=f.open();await p.bind(tabMetadata(f.rows.get(1)),f.state[0]);
 const result=await p.setEnabled(true);assert.equal(result.powerStatus,"RELEASE_UNVERIFIED");
 f.state[0].phase="PAUSED";releaseFails=false;await p.sync();
 assert.equal((await p.status()).powerStatus,"OFF");assert.equal(calls.filter(x=>x==="request").length,1);assert.equal(calls.at(-1),"release");
});
test("T10 changed project scope drops protection even before session reconcile",async()=>{
 const f=fixture();f.state[0].rolloverScope="normal";await f.bind(1);await f.p.setEnabled(true);
 f.rows.get(1).url="https://chatgpt.com/g/g-p-other/c/"+A;
 await f.p.sync();assert.equal((await f.p.status()).protectedTabs,0);assert.equal(f.powerCalls.at(-1),"release");
});

test("R08 transient missing tab metadata retains release obligation until verified restore",async()=>{
 const f=fixture();await f.bind(1);
 const original=f.args.tabs.get;let missing=true;
 f.args.tabs.get=async id=>{if(id===1&&missing)throw Error("temporary read failure");return original(id)};
 f.state[0].phase="STOPPED";
 const failed=await f.p.sync();
 assert.equal(failed.fault,"TAB_RESTORE_UNVERIFIED");
 assert.equal(failed.protectedTabs,0);
 assert.ok(f.local.db[PROTECTION_KEY].leases[1]);
 assert.deepEqual(f.writes,[[1,false]]);
 missing=false;await f.p.sync();
 assert.deepEqual(f.writes,[[1,false],[1,true]]);
 assert.deepEqual(f.local.db[PROTECTION_KEY].leases,{});
});
test("R08 worker initialization failed power release remains unresolved and blocks fresh request",async()=>{
 const f=fixture();let releaseFails=true;const calls=[];
 f.args.power={requestKeepAwake(x){calls.push(x)},releaseKeepAwake(){calls.push("release");if(releaseFails)throw Error("release failed")}};
 const p=f.open();
 await p.bind(tabMetadata(f.rows.get(1)),f.state[0]);
 const failed=await p.setEnabled(true);
 assert.equal(failed.powerStatus,"RELEASE_UNVERIFIED");
 assert.ok(!calls.includes("system"));
 releaseFails=false;
 const restored=await p.sync();
 assert.equal(restored.powerStatus,"REQUESTED");
 assert.deepEqual(calls.slice(-2),["release","system"]);
 f.state[0].phase="STOPPED";
 assert.equal((await p.sync()).powerStatus,"OFF");
});

test("R08 manual-only protection drops active ownership after same-chat route change",async()=>{
 for(const changed of ["https://chatgpt.com/g/g-p-other/c/"+A,"https://chat.openai.com/c/"+A]){
  const f=fixture();assert.equal(f.state[0].rolloverScope,undefined);
  await f.bind(1);await f.p.setEnabled(true);
  assert.equal((await f.p.status()).protectedTabs,1);
  f.rows.get(1).url=changed;
  const state=await f.p.sync();
  assert.equal(state.protectedTabs,0);assert.equal(state.powerStatus,"OFF");
  assert.deepEqual(f.writes,[[1,false],[1,true]]);
  await f.p.sync();assert.deepEqual(f.writes,[[1,false],[1,true]]);
 }
});

test("R08 unverified power opt-out blocks subsequent bindings until explicit verified enable",async()=>{
 const f=fixture();await f.bind(1);await f.p.setEnabled(true);
 const set=f.local.set;let drop=true;
 f.local.set=async v=>{if(drop&&v[PROTECTION_KEY]?.enabled===false)return;await set(v)};
 const off=await f.p.setEnabled(false);
 assert.equal(off.enabled,false);assert.equal(off.powerStatus,"OFF");
 assert.equal(off.fault,"PROTECTION_STORAGE_ERROR");
 assert.equal(f.local.db[PROTECTION_KEY].enabled,true);
 await f.bind(2);assert.equal(f.powerCalls.filter(x=>x==="system").length,1);
 drop=false;await f.bind(2);
 assert.equal(f.local.db[PROTECTION_KEY].enabled,false);
 assert.equal((await f.p.status()).powerStatus,"OFF");
 assert.equal(f.powerCalls.filter(x=>x==="system").length,1);
 await f.p.setEnabled(true);
 assert.equal(f.powerCalls.filter(x=>x==="system").length,2);
});
test("R08 queued power opt-in cannot override newer explicit opt-out",async()=>{
 const f=fixture();await f.bind(1);
 const on=f.p.setEnabled(true),off=f.p.setEnabled(false);
 assert.equal((await on).enabled,false);assert.equal((await off).enabled,false);
 assert.equal(f.local.db[PROTECTION_KEY].enabled,false);
 assert.ok(!f.powerCalls.includes("system"));
});
