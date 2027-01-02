import test from "node:test";
import assert from "node:assert/strict";
import {createLocalScheduler,ALARM_NAME} from "../src/services/local-scheduler.js";
import {createDiagnostics,MAX_EVENTS,MAX_BYTES,MAX_AGE_MS} from "../src/services/diagnostics.js";
test("T07-11 single alarm, no idle polling, stale and unrelated alarm harmless",async()=>{
 let remaining=null,now=100000,reads=0;const calls=[];
 const s=createLocalScheduler({sessions:{async nextLocalDeadline(){reads++;return remaining}},alarms:{async create(n,x){calls.push(["create",n,x.when])},async clear(n){calls.push(["clear",n])}},clock:()=>now});
 await s.sync();await s.sync();assert.deepEqual(calls,[["clear",ALARM_NAME]]);
 remaining=5000;await s.sync();await s.sync();assert.deepEqual(calls.at(-1),["create",ALARM_NAME,105000]);
 const before=reads;await s.onAlarm("foreign");assert.equal(reads,before);
 remaining=null;now+=259200000;await s.onAlarm(ALARM_NAME);assert.equal(calls.filter(x=>x[0]==="create").length,1);
});
test("T07-11 unsupported or failing alarm does not create authority or retry loop",async()=>{
 const faults=[];const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return 100}},alarms:{async create(){throw Error("unavailable")},async clear(){}},report:x=>faults.push(x)});
 assert.equal((await s.sync()).status,"UNAVAILABLE");assert.deepEqual(faults,["SCHEDULER_UNAVAILABLE"]);
 assert.equal((await createLocalScheduler({sessions:{async nextLocalDeadline(){return null}}}).sync()).status,"UNAVAILABLE");
});
test("T07-13 bounded private diagnostics, opt-in detail, expiry and clear",async()=>{
 let now=1000000;const db={};const area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}};
 const d=createDiagnostics({area,version:"0.0.1",clock:()=>now});
 await d.record("READY",{detail:true});await d.record("https://private.example");assert.equal((await d.status()).count,0);
 await d.record("CONNECTION_LOST");await d.record("CONNECTION_LOST");assert.equal((await d.status()).count,1);
 await d.setEnabled(true);
 for(let i=0;i<125;i++){now+=61000;await d.record(i%2?"READY":"PAUSED",{detail:true})}
 const v=await d.export();assert.equal(v.events.length,MAX_EVENTS);assert.ok(new TextEncoder().encode(JSON.stringify(v)).length<MAX_BYTES);
 assert.ok(v.events.every(x=>Object.keys(x).sort().join(",")==="at,code"));
 now+=MAX_AGE_MS;assert.equal((await d.status()).count,0);
 await d.record("STATE_UNAVAILABLE");await d.clear();assert.equal((await d.status()).count,0);
 const bad=createDiagnostics({area:{async get(){throw Error("quota")}},version:"x"});assert.equal((await bad.status()).unavailable,true);
});

test("T07-13 actual state transitions emit only anonymous allowlisted codes, age pruning persists",async()=>{
 let now=100000;const db={};const area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}};
 const d=createDiagnostics({area,version:"0.0.1",clock:()=>now});
 const state=(phase,reason)=>({data:{checkpoints:{"private-chat":{session:{id:"private-session",text:"private prompt",phase,reason}}}}});
 await d.transitions(null,state("READY","NONE"));assert.equal((await d.status()).count,0);
 await d.setEnabled(true);await d.transitions(null,state("READY","NONE"));
 await d.transitions(state("READY","NONE"),state("INTERVENTION_REQUIRED","CONNECTION_LOST"));
 const out=await d.export();assert.deepEqual(out.events.map(x=>x.code),["READY","CONNECTION_LOST","INTERVENTION_REQUIRED"]);assert.ok(!JSON.stringify(out).includes("private"));
 now+=MAX_AGE_MS;assert.equal((await d.status()).count,0);assert.deepEqual(db["ol.diagnostics.v1"].events,[]);
});

test("T07-13 rollover failures are bounded anonymous diagnostics, not chat identifiers",async()=>{
 const db={},area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}};
 const d=createDiagnostics({area,version:"0.0.1",clock:()=>100000});
 for(const code of ["ROLLOVER_UNCERTAIN","ROLLOVER_CAPACITY","SETTINGS_TOO_LARGE","chatgpt:private-id"])await d.record(code);
 assert.deepEqual((await d.export()).events.map(e=>e.code),["ROLLOVER_UNCERTAIN","ROLLOVER_CAPACITY","SETTINGS_TOO_LARGE"]);
});

test("R08 deadline expiry is refreshed before the optional local recheck",async()=>{
 const order=[],alarms=[];
 const s=createLocalScheduler({sessions:{async nextLocalDeadline(){order.push("refresh");return null}},alarms:{async create(n,x){alarms.push(x.when)},async clear(){order.push("clear")}},clock:()=>100000,recheck:async()=>{order.push("check");return {started:0}}});
 assert.equal((await s.sync()).status,"IDLE");
 assert.deepEqual(order,["refresh","check","clear"]);assert.deepEqual(alarms,[]);
});
test("R08 scheduler retains the later coordinator-only deadline and clears it when absent",async()=>{
 let now=100000,local=5000,hint=8000;const calls=[];
 const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return local}},alarms:{async create(n,x){calls.push(["create",x.when])},async clear(){calls.push(["clear"])}},clock:()=>now,recheck:async()=>({started:0,remainingMs:hint})});
 assert.equal((await s.sync()).when,105000);
 now=105000;local=null;hint=3000;
 assert.equal((await s.onAlarm(ALARM_NAME)).when,108000);
 // A native one-shot alarm has already been consumed when onAlarm runs.
 now=108000;hint=null;
 assert.equal((await s.onAlarm(ALARM_NAME)).status,"IDLE");
 await s.sync();
 assert.deepEqual(calls,[["create",105000],["create",108000]]);
 // In contrast, canceling a still-pending deadline must clear the native alarm.
 hint=3000;
 assert.equal((await s.sync()).when,111000);
 hint=null;
 assert.equal((await s.sync()).status,"IDLE");
 await s.sync();
 assert.deepEqual(calls,[["create",105000],["create",108000],["create",111000],["clear"]]);
});

test("R08 diagnostics preference and clear require durable readback, including lost acknowledgements",async()=>{
 const db={},key="ol.diagnostics.v1";let mode="ok";
 const area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){if(mode==="drop")return;Object.assign(db,structuredClone(v));if(mode==="ack")throw Error("lost acknowledgement")}};
 const d=createDiagnostics({area,version:"x",clock:()=>100000});
 await d.record("CONNECTION_LOST");
 mode="drop";
 assert.equal((await d.setEnabled(true)).unavailable,true);
 assert.equal(db[key].enabled,false);
 assert.equal((await d.clear()).unavailable,true);
 assert.equal(db[key].events.length,1);
 mode="ack";
 assert.deepEqual(await d.setEnabled(true),{enabled:true,count:1});
 assert.deepEqual(await d.clear(),{enabled:true,count:0});
 assert.deepEqual(await createDiagnostics({area,version:"x",clock:()=>100000}).status(),{enabled:true,count:0});
 mode="drop";
 assert.equal((await d.setEnabled(false)).unavailable,true);
 assert.equal(db[key].enabled,true);
 mode="ok";
 assert.deepEqual(await d.setEnabled(false),{enabled:false,count:0});
});

test("R08 failed diagnostic opt-out fences further detail until verified explicit opt-in",async()=>{
 const key="ol.diagnostics.v1",db={};let mode="ok",now=100000;
 const area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){if(mode!=="drop")Object.assign(db,structuredClone(v))}};
 const d=createDiagnostics({area,version:"x",clock:()=>now});
 await d.setEnabled(true);await d.record("READY",{detail:true});
 mode="drop";assert.equal((await d.setEnabled(false)).unavailable,true);
 now+=61000;await d.record("PAUSED",{detail:true});
 assert.deepEqual(db[key].events.map(e=>e.code),["READY"]);
 mode="ok";await d.record("STOPPED",{detail:true});
 assert.deepEqual(db[key].events.map(e=>e.code),["READY"]);assert.equal(db[key].enabled,false);
 await d.record("CONNECTION_LOST");
 assert.deepEqual(db[key].events.map(e=>e.code),["READY","CONNECTION_LOST"]);
 await d.setEnabled(true);await d.record("COMPLETE",{detail:true});
 assert.deepEqual(db[key].events.map(e=>e.code),["READY","CONNECTION_LOST","COMPLETE"]);
});
test("R08 newer diagnostic opt-out fences a queued opt-in",async()=>{
 const db={},key="ol.diagnostics.v1";
 const area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}};
 const d=createDiagnostics({area,version:"x",clock:()=>100000});
 const enable=d.setEnabled(true),detail=d.record("READY",{detail:true}),disable=d.setEnabled(false);
 assert.equal((await enable).enabled,false);await detail;
 assert.deepEqual(await disable,{enabled:false,count:0});assert.deepEqual(db[key].events,[]);
});
