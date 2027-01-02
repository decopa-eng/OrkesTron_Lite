import test from 'node:test';
import assert from 'node:assert/strict';
import {createSettingsStore} from '../src/services/settings-store.js';
import {createCommandLibrary} from '../src/services/command-library.js';
const f=()=>{const db={};const store=createSettingsStore({async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}});return {store,library:createCommandLibrary(store)}};
const missing=Array.from({length:109},(_,i)=>'custom-missing-'+i);
test('AUD-02 full stale favorites cannot block adding valid favorite',async()=>{
 const {store,library}=f();await store.saveCommandData({commands:{},favoriteCommands:['OP-01',...missing],recentCommands:['OP-03']});
 await store.savePreferences({...((await store.read()).data.preferences),defaults:{...((await store.read()).data.preferences.defaults),commandId:missing[0]}});
 await library.favorite('OP-02',true);
 const d=(await store.read()).data;assert.deepEqual(d.favoriteCommands,['OP-01','OP-02']);assert.deepEqual(d.recentCommands,['OP-03']);assert.equal(d.preferences.defaults.commandId,missing[0]);
});
test('AUD-02 retain ordering and all 110 existing valid favorites',async()=>{
 const {store,library}=f();const commands=Object.fromEntries(Array.from({length:100},(_,i)=>['custom-'+i,{name:'Command '+i,text:'Text '+i}]));
 const ids=[...Array.from({length:10},(_,i)=>'OP-'+String(i+1).padStart(2,'0')),...Object.keys(commands)];
 await store.saveCommandData({commands,favoriteCommands:ids,recentCommands:[]});await library.favorite('OP-01',true);assert.deepEqual((await store.read()).data.favoriteCommands,ids);
 await library.favorite('OP-05',false);assert.deepEqual((await store.read()).data.favoriteCommands,ids.filter(x=>x!=='OP-05'));
 await library.favorite('OP-05',true);assert.deepEqual((await store.read()).data.favoriteCommands,[...ids.filter(x=>x!=='OP-05'),'OP-05']);
});
