import test from 'node:test';
import assert from 'node:assert/strict';
import {createProtection,PROTECTION_KEY} from '../src/services/protection.js';
import {tabMetadata} from '../src/adapters/chatgpt/tabs.js';
const chat='00000000-0000-0000-0000-000000000001';
function fixture(){
 const area=()=>{const db={};return {db,async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}}};
 const local=area(),session=area(),row={id:1,windowId:1,url:'https://chatgpt.com/c/'+chat,status:'complete',autoDiscardable:true},state={id:'master',chatKey:'chatgpt:'+chat,phase:'READY'},calls=[];
 let permit=true,failRelease=false;
 const p=createProtection({local,session,makeId:()=> 'epoch',sessions:{async list(){return [state]}},tabs:{async get(){return {...row}},async update(id,v){Object.assign(row,v)}},permissions:{async contains(x){return x.origins?true:permit}},power:{requestKeepAwake(x){calls.push(x)},releaseKeepAwake(){calls.push('release');if(failRelease)throw Error('release failed')}}});
 return {p,local,row,state,calls,deny:()=>permit=false,fail:v=>failRelease=v};
}
async function enabled(){const f=fixture();await f.p.bind(tabMetadata(f.row),f.state);assert.equal((await f.p.setEnabled(true)).powerStatus,'REQUESTED');return f;}
test('AUD-03 denied repeat enable releases an existing system request immediately',async()=>{
 const f=await enabled();f.deny();const r=await f.p.setEnabled(true);
 assert.equal(r.enabled,false);assert.equal(r.powerStatus,'UNAVAILABLE');assert.equal(f.calls.at(-1),'release');assert.equal(f.local.db[PROTECTION_KEY].enabled,false);assert.equal(f.calls.filter(x=>x==='system').length,1);
});
test('AUD-03 denied repeat enable preserves failed release obligation',async()=>{
 const f=await enabled();f.deny();f.fail(true);const r=await f.p.setEnabled(true);
 assert.equal(r.enabled,false);assert.equal(r.powerStatus,'RELEASE_UNVERIFIED');assert.equal(f.local.db[PROTECTION_KEY].enabled,false);assert.equal(f.calls.at(-1),'release');
 f.fail(false);assert.equal((await f.p.sync()).powerStatus,'OFF');assert.equal(f.calls.filter(x=>x==='system').length,1);
});
