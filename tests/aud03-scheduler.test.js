import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalScheduler,ALARM_NAME} from '../src/services/local-scheduler.js';
function fixture(remaining=5000,now=100000){
 const calls=[],faults=[];
 const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return remaining}},alarms:{async create(n,x){calls.push(['create',n,x.when])},async clear(n){calls.push(['clear',n])}},clock:()=>now,report:code=>faults.push(code)});
 return {s,calls,faults,setRemaining:v=>remaining=v,setClock:v=>now=v};
}
test('AUD-03 malformed local deadline never creates or retains an alarm',async()=>{
 for(const bad of [undefined,NaN,Infinity,-1,'5000',Number.MAX_SAFE_INTEGER]){
  const f=fixture();assert.equal((await f.s.sync()).status,'SCHEDULED');f.setRemaining(bad);
  assert.deepEqual(await f.s.sync(),{status:'UNAVAILABLE'});
  assert.deepEqual(f.calls,[['create',ALARM_NAME,105000],['clear',ALARM_NAME]]);
  assert.deepEqual(f.faults,['SCHEDULER_UNAVAILABLE']);
 }
});
test('AUD-03 invalid wall clock cannot be passed to native alarm API',async()=>{
 for(const bad of [NaN,Infinity,-1,'100000',Number.MAX_SAFE_INTEGER]){
  const f=fixture(5000,bad);assert.deepEqual(await f.s.sync(),{status:'UNAVAILABLE'});
  assert.deepEqual(f.calls,[['clear',ALARM_NAME]]);assert.deepEqual(f.faults,['SCHEDULER_UNAVAILABLE']);
 }
});
test('AUD-03 local fractional deadline, wake floor and idle semantics preserved',async()=>{
 const f=fixture(5000.25);assert.deepEqual(await f.s.sync(),{status:'SCHEDULED',when:105000.25});
 f.setRemaining(0);assert.deepEqual(await f.s.onAlarm(ALARM_NAME),{status:'SCHEDULED',when:101000});
 f.setRemaining(null);assert.deepEqual(await f.s.sync(),{status:'IDLE'});
 assert.deepEqual(f.calls,[['create',ALARM_NAME,105000.25],['create',ALARM_NAME,101000],['clear',ALARM_NAME]]);assert.deepEqual(f.faults,[]);
});

// Existing wake events reconcile a missing or replaced native alarm; no idle scan.
test('T07-11 missing or replaced native deadline is restored once on existing sync',async()=>{
 let now=100000,remaining=5000,native,reads=0;const writes=[];
 const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return remaining}},alarms:{async create(name,{when}){writes.push(when);native={name,scheduledTime:when}},async clear(){native=undefined},async get(){reads++;return native}},clock:()=>now});
 assert.equal((await s.sync()).when,105000);assert.equal(reads,1);
 assert.equal((await s.sync()).when,105000);assert.equal(reads,2);assert.deepEqual(writes,[105000]);
 for(const bad of [undefined,{name:ALARM_NAME,scheduledTime:200000},{name:ALARM_NAME,scheduledTime:NaN},{name:ALARM_NAME,scheduledTime:105000,periodInMinutes:1}]){
  native=bad;assert.equal((await s.sync()).when,105000);assert.deepEqual(native,{name:ALARM_NAME,scheduledTime:105000});
 }
 assert.equal(writes.length,5);remaining=null;assert.equal((await s.sync()).status,'IDLE');const before=reads;await s.sync();assert.equal(reads,before);assert.equal(native,undefined);
});
test('T07-11 native alarm read failure clears hint and reports unavailable without dispatch',async()=>{
 let fail=false;const calls=[],faults=[];
 const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return 5000}},alarms:{async create(n,x){calls.push(['create',n,x.when])},async clear(n){calls.push(['clear',n])},async get(){if(fail)throw Error('native unavailable');return {name:ALARM_NAME,scheduledTime:105000}}},clock:()=>100000,report:code=>faults.push(code)});
 assert.equal((await s.sync()).status,'SCHEDULED');fail=true;assert.deepEqual(await s.sync(),{status:'UNAVAILABLE'});
 assert.deepEqual(calls,[['create',ALARM_NAME,105000],['clear',ALARM_NAME]]);assert.deepEqual(faults,['SCHEDULER_UNAVAILABLE']);
});

test('T07-11 native scheduling adjustment is not mistaken for a lost or replaced alarm',async()=>{
 let native,creates=0;const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return 5000}},alarms:{async create(name,{when}){creates++;native={name,scheduledTime:when+25000,periodInMinutes:null}},async get(){return native},async clear(){native=undefined}},clock:()=>100000});
 assert.equal((await s.sync()).status,'SCHEDULED');assert.equal(native.scheduledTime,130000);
 assert.equal((await s.sync()).status,'SCHEDULED');assert.equal(creates,1);
 native.scheduledTime=200000;assert.equal((await s.sync()).status,'SCHEDULED');assert.equal(creates,2);
});
test('T07-11 create acknowledgement without native alarm is not reported scheduled',async()=>{
 const calls=[],faults=[];const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return 5000}},alarms:{async create(){calls.push('create')},async get(){return undefined},async clear(){calls.push('clear')}},clock:()=>100000,report:code=>faults.push(code)});
 assert.deepEqual(await s.sync(),{status:'UNAVAILABLE'});assert.deepEqual(calls,['create','clear']);assert.deepEqual(faults,['SCHEDULER_UNAVAILABLE']);
});

test('T07-11 absent native alarm support reports pending local work but stays quiet at idle',async()=>{
 let remaining=null;const faults=[];let checks=0;
 const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return remaining}},report:code=>faults.push(code),recheck:async()=>{checks++}});
 assert.deepEqual(await s.sync(),{status:'UNAVAILABLE',remaining:null});assert.deepEqual(faults,[]);
 remaining=5000;assert.deepEqual(await s.sync(),{status:'UNAVAILABLE',remaining:5000});
 assert.deepEqual(faults,['SCHEDULER_UNAVAILABLE']);assert.equal(checks,0);
});
test('T07-11 native alarm API loss invalidates old cached wake and recovery schedules anew',async()=>{
 let remaining=5000,checks=0;const calls=[],faults=[];
 const create=async(n,x)=>{calls.push(['create',n,x.when])};
 const alarms={create,async clear(n){calls.push(['clear',n])}};
 const s=createLocalScheduler({sessions:{async nextLocalDeadline(){return remaining}},alarms,clock:()=>100000,report:code=>faults.push(code),recheck:async()=>{checks++}});
 assert.equal((await s.sync()).when,105000);
 alarms.create=undefined;
 assert.deepEqual(await s.sync(),{status:'UNAVAILABLE',remaining:5000});
 assert.equal(checks,1);assert.deepEqual(faults,['SCHEDULER_UNAVAILABLE']);
 alarms.create=create;
 assert.equal((await s.sync()).when,105000);
 assert.deepEqual(calls,[['create',ALARM_NAME,105000],['clear',ALARM_NAME],['create',ALARM_NAME,105000]]);
 remaining=null;assert.equal((await s.sync()).status,'IDLE');
});
