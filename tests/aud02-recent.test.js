import test from 'node:test';
import assert from 'node:assert/strict';
import {createSettingsStore} from '../src/services/settings-store.js';
import {createCommandLibrary} from '../src/services/command-library.js';
const fixture=()=>{const db={};const store=createSettingsStore({async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}});return {store,library:createCommandLibrary(store)}};
test('AUD-02 stale recent IDs cannot evict visible history during explicit preparation',async()=>{
 const {store,library}=fixture();const stale=Array.from({length:18},(_,i)=>'custom-missing-'+i);
 await store.saveCommandData({commands:{},favoriteCommands:['OP-04'],recentCommands:[...stale,'OP-02','OP-03']});
 const p=await library.preview('OP-01','tr');await library.prepare('OP-01','tr','continue',p.text,p.revision);
 const d=(await store.read()).data;assert.deepEqual(d.recentCommands,['OP-01','OP-02','OP-03']);assert.deepEqual(d.favoriteCommands,['OP-04']);assert.deepEqual(d.checkpoints,{});
});
test('AUD-02 full valid recent history still deduplicates and caps at 20',async()=>{
 const {store,library}=fixture();const commands=Object.fromEntries(Array.from({length:21},(_,i)=>['custom-'+i,{name:'Command '+i,text:'Text '+i}]));const ids=Object.keys(commands);
 await store.saveCommandData({commands,favoriteCommands:[],recentCommands:ids.slice(0,20)});
 for(const id of [ids[5],ids[20]]){const p=await library.preview(id,'en');await library.prepare(id,'en','continue',p.text,p.revision)}
 assert.deepEqual((await store.read()).data.recentCommands,[ids[20],ids[5],...ids.slice(0,19).filter(id=>id!==ids[5])]);
});
