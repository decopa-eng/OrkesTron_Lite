import test from 'node:test';
import assert from 'node:assert/strict';
import {createBrowserStatus,operationOutcome} from '../src/services/browser-status.js';
import {defaultData} from '../src/core/settings-schema.js';
const key='ol.notification-state';
function fixture(){
 const data=defaultData(),db={},native={},shown=[];let rows=[],failTitle=false,writes=0;
 const area={async get(k){const v=structuredClone(db[k]);return {[k]:v&&{fault:v.fault,seen:Object.fromEntries(Object.entries(v.seen).reverse())}}},async set(v){writes++;Object.assign(db,structuredClone(v))}};
 const status=createBrowserStatus({area,store:{async read(){return {data}}},sessions:{async list(){return rows}},action:{async setBadgeBackgroundColor({color}){native.color=color},async setBadgeText({text}){native.text=text},async setTitle({title}){if(failTitle)throw Error('native failure');native.title=title}},notifications:{async getPermissionLevel(){return 'granted'},async create(x){shown.push(x)}}});
 return {status,native,shown,rows:v=>rows=v,failTitle:v=>failTitle=v,writes:()=>writes};
}
test('AUD-03 partial badge failure cannot leave stale native badge when previous state returns',async()=>{
 const f=fixture();f.rows([{phase:'READY'}]);await f.status.sync();const before={...f.native};assert.equal(before.text,'1');
 f.failTitle(true);f.rows([{phase:'INTERVENTION_REQUIRED'}]);await f.status.sync();assert.equal(f.native.text,'!');
 f.failTitle(false);f.rows([{phase:'READY'}]);await f.status.sync();assert.deepEqual(f.native,before);
});
test('AUD-03 equivalent reordered notification ledger needs no extra storage write',async()=>{
 const f=fixture();f.rows([{chatKey:'a',id:'one',phase:'COMPLETE'},{chatKey:'b',id:'two',phase:'COMPLETE'}]);await f.status.sync();assert.equal(f.shown.length,2);const writes=f.writes();
 await f.status.sync();await f.status.sync();assert.equal(f.writes(),writes);assert.equal(f.shown.length,2);
});

test('AUD-04 mixed batch result retains fault and reports failed items without changing response',async()=>{
 const f=fixture();await f.status.report('WRITE_UNVERIFIED');
 const result={ok:true,data:[{ok:true,data:{}},{ok:false,error:'PREVIEW_MISMATCH'},{ok:false,error:'WRITE_CONFLICT'},{ok:false,error:'WRITE_CONFLICT'}]},before=structuredClone(result);
 const outcome=operationOutcome('ui.targets.batchStart',result);
 assert.deepEqual(outcome,{clearFault:false,errors:['PREVIEW_MISMATCH','WRITE_CONFLICT']});
 if(outcome.clearFault)await f.status.clearFault();for(const code of outcome.errors)await f.status.report(code);
 assert.equal(f.native.text,'!');assert.deepEqual(result,before);
 const recovered=operationOutcome('ui.targets.batchStart',{ok:true,data:[{ok:true,data:{}}]});
 assert.deepEqual(recovered,{clearFault:true,errors:[]});
 if(recovered.clearFault)await f.status.clearFault();assert.equal(f.native.text,'');
});
test('AUD-04 all failed batch and invalid batch result never clear an existing fault',()=>{
 assert.deepEqual(operationOutcome('ui.targets.batchStart',{ok:true,data:[{ok:false,error:'SETTINGS_UNAVAILABLE'}]}),{clearFault:false,errors:['SETTINGS_UNAVAILABLE']});
 for(const data of [null,[]])assert.deepEqual(operationOutcome('ui.targets.batchStart',{ok:true,data}),{clearFault:false,errors:['STATE_UNAVAILABLE']});
 assert.deepEqual(operationOutcome('ui.targets.batchStart',{ok:true,data:[null]}),{clearFault:false,errors:['SETTINGS_UNAVAILABLE']});
});
test('AUD-04 ordinary read, mutation and rejection keep their fault policy',()=>{
 for(const type of ['ui.status','ui.settings.read','ui.commands.list','ui.backup.preview','ui.diagnostics.status','ui.backup.export','ui.builder.defaults'])assert.deepEqual(operationOutcome(type,{ok:true}),{clearFault:false,errors:[]});
 assert.deepEqual(operationOutcome('ui.settings.appearance',{ok:true}),{clearFault:true,errors:[]});
 assert.deepEqual(operationOutcome(undefined,{ok:false,error:'UNAUTHORIZED'}),{clearFault:false,errors:['UNAUTHORIZED']});
});

test('AUD-04 selected stop missing and uncertain outcomes retain existing local fault',async()=>{
 const f=fixture();await f.status.report('WRITE_UNVERIFIED');
 const result={ok:true,data:[{chatKey:'a',phase:'STOPPED',reason:'NONE'},{chatKey:'b',phase:'INTERVENTION_REQUIRED',reason:'STOPPED_UNCERTAIN'}]};
 const before=structuredClone(result),out=operationOutcome('ui.targets.stopSelected',result,['a','b','c']);
 assert.deepEqual(out,{clearFault:false,errors:['STOPPED_UNCERTAIN','SESSION_NOT_FOUND']});
 if(out.clearFault)await f.status.clearFault();for(const code of out.errors)await f.status.report(code);
 assert.equal(f.native.text,'!');assert.deepEqual(result,before);
});
test('AUD-04 selected stop recognizes complete and stopped results without changing emergency contract',()=>{
 const result={ok:true,data:[{chatKey:'a',phase:'STOPPED'},{chatKey:'b',phase:'COMPLETE'}]};
 assert.deepEqual(operationOutcome('ui.targets.stopSelected',result,['a','b','a']),{clearFault:true,errors:[]});
 assert.deepEqual(operationOutcome('ui.targets.stopSelected',{ok:true,data:[]},['a']),{clearFault:false,errors:['SESSION_NOT_FOUND']});
 assert.deepEqual(operationOutcome('ui.targets.stopSelected',{ok:true,data:null},['a']),{clearFault:false,errors:['STATE_UNAVAILABLE']});
 assert.deepEqual(operationOutcome('ui.sessions.emergencyStop',{ok:true,data:[]}),{clearFault:true,errors:[]});
});
