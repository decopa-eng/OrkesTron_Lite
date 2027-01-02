import test from 'node:test';
import assert from 'node:assert/strict';
import {createSettingsStore,SETTINGS_KEY} from '../src/services/settings-store.js';
import {defaultData} from '../src/core/settings-schema.js';
import {encodeBackup} from '../src/services/backup.js';
const initial=()=>({schemaVersion:3,revision:4,data:defaultData()});
function fixture(){
 let record=initial(),reads=0,writes=0,inject=null;
 const store=createSettingsStore({async get(k){reads++;if(inject?.at===reads){record=structuredClone(inject.record);inject=null}return {[k]:structuredClone(record)}},async set(v){writes++;record=structuredClone(v[SETTINGS_KEY])}},{makeToken:()=>"preview"});
 return {store,record:()=>structuredClone(record),replace:r=>{record=structuredClone(r)},inject:(at,r)=>{inject={at,record:r}},reads:()=>reads,writes:()=>writes};
}
const backup=()=>{const d=defaultData();d.preferences.language='en';return encodeBackup(d)};
test('AUD-02 same revision but different settings invalidate preview',async()=>{
 const f=fixture(),p=await f.store.prepareImport(backup()),r=f.record();r.data.preferences.theme='dark';f.replace(r);const writes=f.writes();
 await assert.rejects(f.store.applyImport(p.token,true),/IMPORT_STALE/);assert.deepEqual(f.record(),r);assert.equal(f.writes(),writes);
 await assert.rejects(f.store.applyImport(p.token,true),/IMPORT_CONFIRMATION_REQUIRED/);
});
test('AUD-02 replacement between reads is not silently overwritten',async()=>{
 const f=fixture(),p=await f.store.prepareImport(backup()),r=f.record();r.revision++;r.data.preferences.theme='dark';f.inject(f.reads()+2,r);
 await assert.rejects(f.store.applyImport(p.token,true),/IMPORT_STALE|WRITE_CONFLICT/);assert.deepEqual(f.record(),r);
});
test('AUD-02 valid preview uses one transaction read plus verified readback',async()=>{
 const f=fixture(),p=await f.store.prepareImport(backup()),reads=f.reads(),writes=f.writes();const result=await f.store.applyImport(p.token,true);
 assert.equal(f.reads()-reads,2);assert.equal(f.writes()-writes,1);assert.equal(result.revision,5);assert.equal(result.data.preferences.language,'en');
});
