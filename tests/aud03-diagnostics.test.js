import test from 'node:test';
import assert from 'node:assert/strict';
import {createDiagnostics} from '../src/services/diagnostics.js';
const key='ol.diagnostics.v1';
function fixture(raw,clock=()=>100000){
 const db={};if(raw!==undefined)db[key]=structuredClone(raw);
 const d=createDiagnostics({area:{async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}},version:'test',clock});
 return {d,record:()=>structuredClone(db[key])};
}
test('AUD-03 malformed diagnostic preference cannot authorize detail',async()=>{
 for(const raw of [{enabled:true},{enabled:true,events:null},{enabled:true,events:[],unexpected:true}]){
  const f=fixture(raw);await f.d.record('READY',{detail:true});assert.deepEqual(f.record(),{enabled:false,events:[]});
  await f.d.record('CONNECTION_LOST');assert.deepEqual(f.record().events,[{code:'CONNECTION_LOST',at:100000}]);
  assert.equal((await f.d.setEnabled(true)).enabled,true);await f.d.record('PAUSED',{detail:true});assert.equal(f.record().events.at(-1).code,'PAUSED');
 }
});
test('AUD-03 append uses a single validated timestamp',async()=>{
 let calls=0;const f=fixture(undefined,()=>++calls===1?100000:NaN);
 await f.d.record('CONNECTION_LOST');assert.equal(calls,1);assert.deepEqual(f.record(),{enabled:false,events:[{code:'CONNECTION_LOST',at:100000}]});
});
test('AUD-03 valid persisted opt-in keeps valid entries and prunes invalid or expired ones',async()=>{
 const f=fixture({enabled:true,events:[{code:'READY',at:99000},{code:'bogus',at:99000},{code:'PAUSED',at:100001}]});
 assert.deepEqual(await f.d.status(),{enabled:true,count:1});await f.d.record('STOPPED',{detail:true});assert.deepEqual(f.record().events,[{code:'READY',at:99000},{code:'STOPPED',at:100000}]);
});
