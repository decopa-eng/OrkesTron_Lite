import test from 'node:test';
import assert from 'node:assert/strict';
import {createBrowserStatus} from '../src/services/browser-status.js';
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
