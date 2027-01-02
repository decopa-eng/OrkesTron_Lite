import test from 'node:test';
import assert from 'node:assert/strict';
import {createChatTargets} from '../src/services/chat-targets.js';
import {createSessions} from '../src/services/sessions.js';
import {createSettingsStore} from '../src/services/settings-store.js';
import {previewCommand} from '../src/prompts/library.js';
const identity=n=>({provider:'chatgpt',conversationId:'00000000-0000-0000-0000-00000000000'+n,verified:true});
const a=identity(1),b=identity(2),key=i=>'chatgpt:'+i.conversationId;
async function fixture(){
 const db={},store=createSettingsStore({async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}});
 let seq=0;const sessions=createSessions(store,{makeId:()=>String(++seq)});
 for(const i of [a,b]){const r=await store.read(),p=previewCommand(r.data,'OP-01','tr');await sessions.start(i,{expectedText:p.text,revision:r.revision,confirmed:true,language:'tr'});}
 return {store,sessions};
}
test('AUD-03 invalid selected-stop arguments do not become emergency stop or latch other sessions',async()=>{
 for(const invalid of [undefined,null,[],Array(1),[a,,b],[a,{}]]){
  const f=await fixture(),before=await f.store.read();
  await assert.rejects(f.sessions.stopSelected(invalid),/INVALID_TARGETS|INVALID_RECORD|UNVERIFIED_CHAT/);
  assert.deepEqual(await f.store.read(),before);
  assert.ok((await f.sessions.list()).every(s=>s.phase==='READY'&&!s.halted));
 }
});
test('AUD-03 sparse target stop request produces no cancellation or session mutation',async()=>{
 const calls=[],targets=createChatTargets({sessions:{async stopSelected(){calls.push('stop')}},automatic:{cancel(...args){calls.push(['cancel',...args])}},liveSend:{invalidate(...args){calls.push(['invalidate',...args])}}});
 for(const invalid of [Array(1),[key(a),,key(b)]])await assert.rejects(targets.stopSelected(invalid),/INVALID_TARGETS/);
 assert.deepEqual(calls,[]);
});
test('AUD-03 explicit selected stop preserves other sessions and emergency stop remains global',async()=>{
 const f=await fixture();await f.sessions.stopSelected([a,a]);
 assert.deepEqual((await f.sessions.list()).map(s=>[s.chatKey,s.phase,s.halted]),[[key(a),'STOPPED',false],[key(b),'READY',false]]);
 await f.sessions.emergencyStop();assert.ok((await f.sessions.list()).every(s=>s.phase==='STOPPED'));
});
