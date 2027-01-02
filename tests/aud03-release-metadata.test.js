import test from 'node:test';
import assert from 'node:assert/strict';
import {createProtection,PROTECTION_KEY} from '../src/services/protection.js';
import {tabMetadata} from '../src/adapters/chatgpt/tabs.js';
const uuid='00000000-0000-0000-0000-000000000001',url='https://chatgpt.com/c/'+uuid;
function fixture(){
 const area=()=>{const db={};return {db,async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}}};
 const local=area(),session=area(),row={id:1,windowId:1,url,status:'complete',autoDiscardable:true},state={id:'master',chatKey:'chatgpt:'+uuid,phase:'READY'},writes=[];
 const p=createProtection({local,session,makeId:()=> 'epoch',sessions:{async list(){return [state]}},tabs:{async get(){return {...row}},async update(id,v){writes.push([id,v.autoDiscardable]);Object.assign(row,v)}},permissions:{async contains(){return true}}});
 return {p,local,row,state,writes};
}
async function owned(){const f=fixture();await f.p.bind(tabMetadata(f.row),f.state);assert.deepEqual(f.writes,[[1,false]]);f.state.phase='STOPPED';return f;}
test('AUD-03 missing URL is not evidence of a different tab; restore only after matching metadata returns',async()=>{
 const f=await owned();delete f.row.url;
 const r=await f.p.sync();assert.equal(r.fault,'TAB_RESTORE_UNVERIFIED');assert.equal(r.protectedTabs,0);
 assert.ok(f.local.db[PROTECTION_KEY].leases[1]);assert.deepEqual(f.writes,[[1,false]]);
 f.row.url=url;await f.p.sync();assert.deepEqual(f.writes,[[1,false],[1,true]]);assert.deepEqual(f.local.db[PROTECTION_KEY].leases,{});
});
test('AUD-03 known different identity discards obligation without changing the foreign tab',async()=>{
 const f=await owned();f.row.url='https://example.com/';await f.p.sync();assert.deepEqual(f.local.db[PROTECTION_KEY].leases,{});assert.deepEqual(f.writes,[[1,false]]);
 f.row.url=url;await f.p.sync();assert.deepEqual(f.writes,[[1,false]]);
});
test('AUD-03 explicit tab removal clears an unresolved missing-URL obligation',async()=>{
 const f=await owned();delete f.row.url;await f.p.sync();assert.ok(f.local.db[PROTECTION_KEY].leases[1]);await f.p.tabRemoved(1);assert.deepEqual(f.local.db[PROTECTION_KEY].leases,{});assert.deepEqual(f.writes,[[1,false]]);
});

test('AUD-03 pending navigation retains release obligation until canceled navigation resolves',async()=>{
 const f=await owned();f.row.pendingUrl='https://example.com/';
 const result=await f.p.sync();assert.equal(result.protectedTabs,0);assert.equal(result.fault,'TAB_RESTORE_UNVERIFIED');
 assert.ok(f.local.db[PROTECTION_KEY].leases[1]);assert.deepEqual(f.writes,[[1,false]]);
 delete f.row.pendingUrl;await f.p.sync();
 assert.deepEqual(f.writes,[[1,false],[1,true]]);assert.deepEqual(f.local.db[PROTECTION_KEY].leases,{});
});
test('AUD-03 completed foreign navigation abandons retained obligation without a foreign write',async()=>{
 const f=await owned();f.row.pendingUrl='https://example.com/';await f.p.sync();
 assert.ok(f.local.db[PROTECTION_KEY].leases[1]);f.row.url=f.row.pendingUrl;delete f.row.pendingUrl;
 await f.p.sync();assert.deepEqual(f.local.db[PROTECTION_KEY].leases,{});assert.deepEqual(f.writes,[[1,false]]);
});
test('AUD-03 same committed URL permits ordinary verified release',async()=>{
 const f=await owned();await f.p.sync();assert.deepEqual(f.writes,[[1,false],[1,true]]);assert.deepEqual(f.local.db[PROTECTION_KEY].leases,{});
});
