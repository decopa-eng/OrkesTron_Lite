import test from 'node:test';
import assert from 'node:assert/strict';
import {createTabAdapter,tabMetadata} from '../src/adapters/chatgpt/tabs.js';
import {createChatTargets} from '../src/services/chat-targets.js';
import {createSettingsStore} from '../src/services/settings-store.js';
import {createSessions} from '../src/services/sessions.js';
import {defaultSettings} from '../src/core/settings-schema.js';
const id='00000000-0000-0000-0000-000000000001',key='chatgpt:'+id,identity={provider:'chatgpt',conversationId:id,verified:true};
const url='https://chatgpt.com/g/g-p-example/c/'+id;
async function fixture({mode='manual',synthetic=false}={}){
 const db={},rows=new Map([[1,{id:1,windowId:1,url,title:'Synthetic',status:'complete'}]]);
 const store=createSettingsStore({async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}});
 let i=0;const sessions=createSessions(store,{makeId:()=>String(++i),syntheticEvidence:synthetic,syntheticContinuation:synthetic});
 const adapter=createTabAdapter({tabs:{async query(){return [...rows.values()]},async get(i){if(!rows.has(i))throw Error('closed');return rows.get(i)}},permissions:{async contains(){return true}}});
 const targets=createChatTargets({adapter,store,sessions});await store.saveChat(identity,{...defaultSettings(),mode},false);
 const p=await targets.preview(1,key,'tr','continue');const a=await targets.start(1,key,{expectedText:p.text,revision:p.revision,confirmed:true,language:'tr'});
 const state=()=>sessions.status(identity,a.id);
 const loading=async(extra={})=>{Object.assign(rows.get(1),{status:'loading'},extra);await targets.onTabChanged(1,{status:'loading'})};
 const complete=async()=>{rows.get(1).status='complete';delete rows.get(1).pendingUrl;await targets.onTabChanged(1,{status:'complete'})};
 return {rows,store,sessions,targets,a,state,loading,complete};
}
test('FIELD-RC5-02 same manual project reload pauses and requires explicit revalidation',async()=>{
 const f=await fixture();await f.loading();let s=await f.state();assert.equal(s.phase,'PAUSED');assert.equal(s.reason,'RESTART_REQUIRES_USER');assert.equal(s.count,0);
 await assert.rejects(f.targets.change(1,key,f.a.id,'resume',true),/UNKNOWN_STATE/);
 await f.complete();s=await f.state();assert.equal(s.phase,'PAUSED');assert.equal(s.id,f.a.id);assert.equal(s.text,f.a.text);assert.deepEqual(s.settings,f.a.settings);
 await assert.rejects(f.targets.prepare(1,key,f.a.id,true),/INVALID_TRANSITION/);
 await assert.rejects(f.targets.change(1,key,f.a.id,'resume',false),/SESSION_CONFIRMATION_REQUIRED/);
 assert.equal((await f.targets.change(1,key,f.a.id,'resume',true)).phase,'READY');assert.equal((await f.state()).count,0);
});
test('FIELD-RC5-02 navigation to other scope or pending route remains intervention',async()=>{
 for(const extra of [{pendingUrl:url.replace('g-p-example','g-p-other')},{url:url.replace('g-p-example','g-p-other')},{windowId:2}]){
  const f=await fixture();await f.loading(extra);assert.equal((await f.state()).phase,'INTERVENTION_REQUIRED');
 }
});
test('FIELD-RC5-02 pending evidence is never made resumable by reload',async()=>{
 const f=await fixture({synthetic:true});await f.sessions.reserveFixture(identity,f.a.id);await f.loading();await f.complete();const s=await f.state();assert.equal(s.phase,'INTERVENTION_REQUIRED');assert.equal(s.reason,'UNCERTAIN_OUTCOME');assert.equal(s.count,0);
 await assert.rejects(f.targets.change(1,key,f.a.id,'resume',true),/INVALID_TRANSITION/);
});
test('FIELD-RC5-02 loading hint grants no identity or direct resolve',async()=>{
 const meta=tabMetadata({id:1,windowId:1,url,status:'loading'});assert.equal(meta.identity,null);assert.equal(meta.chatKey,null);
 const f=await fixture();await f.loading();const v=await f.targets.list();assert.equal(v.rows[0].chatKey,null);assert.ok(!Object.hasOwn(v.rows[0],'hintScope'));assert.ok(!Object.hasOwn(v.rows[0],'reloading'));await assert.rejects(f.targets.preview(1,key,'tr','continue'),/UNKNOWN_STATE/);
});
