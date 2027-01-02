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
