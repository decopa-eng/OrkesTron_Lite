import {previewCommand} from "../prompts/library.js";
import {settings} from "../core/settings-schema.js";
const fail=code=>{throw Error(code)};
const ACTIVE=new Set(["READY","WAITING","AWAITING_EVIDENCE"]);
const DISRUPT=new Set(["IDENTITY_CHANGED","TAB_CLOSED","CONNECTION_LOST","UNKNOWN_STATE"]);
// Only native metadata discovery can be retried, never a mutation or delivery.
const DISCOVERY_BACKOFF_MS=Object.freeze([250,750]);
const MAX_EVENT_KEYS=500;
const transientDiscovery=e=>["CONNECTION_LOST","UNKNOWN_STATE"].includes(e?.message);
// Contradictory route hints may veto a handoff, never authorize one.
const conflictingScope=(rows,key,scope)=>rows.some(r=>(r.chatKey===key||r.hintKey===key)&&(r.scope??r.hintScope)!=null&&(r.scope??r.hintScope)!==scope);
const publicRow=({identity,hintKey,hintScope,reloading,scope,origin,...row})=>({...row,chatType:identity?(scope==="normal"?"normal":"project"):"unknown"});
function identityForKey(key){
 if(typeof key!=="string"||!/^chatgpt:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(key))fail("INVALID_TARGET");
 return {provider:"chatgpt",conversationId:key.slice(8),verified:true};
}
export function createChatTargets({adapter,store,sessions,library,protection,manualRollover=false,liveSend,confirmedEnabled=()=>!!liveSend,automatic,automaticEnabled=()=>false,kick=()=>{},delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))}){
 let known=new Map(),tail=Promise.resolve(),stopEpoch=0,offline=globalThis.navigator?.onLine===false,queuedEvents=null;
 const requireConnected=()=>{if(offline)fail("CONNECTION_LOST")};const batches=new Set(),pendingActions=new Set();
 const cancelActions=keys=>{for(const h of pendingActions)if(keys.includes(h.source)||keys.includes(h.dest))h.canceled=true};
 const queueAction=(source,dest,fn,ids={})=>{const h={source,dest,...ids,canceled:false,epoch:stopEpoch};pendingActions.add(h);return serial(()=>fn(h)).finally(()=>pendingActions.delete(h))};
 const canceled=h=>h.canceled||h.epoch!==stopEpoch;
 const guard=h=>{requireConnected();if(canceled(h))fail("SESSION_HALTED")};
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 async function reconcile(rows,reason){
  const open=new Set(rows.filter(x=>x.identity).map(x=>x.chatKey));
  const current=await sessions.list();
  for(const session of current){
   if(!session.id||!ACTIVE.has(session.phase))continue;
   if(open.has(session.chatKey)){
    if(session.rolloverScope&&!rows.some(r=>r.identity&&r.chatKey===session.chatKey&&r.scope===session.rolloverScope))await sessions.disrupt(identityForKey(session.chatKey),session.id,"IDENTITY_CHANGED");
    continue;
   }
   const previous=[...known.values()].filter(x=>x.chatKey===session.chatKey);
   const moved=previous.some(x=>rows.some(r=>r.tabId===x.tabId&&r.chatKey!==null&&r.chatKey!==x.chatKey));
   const sleeping=rows.some(r=>r.status==="TAB_SUSPENDED"&&r.hintKey===session.chatKey);
   const unknown=previous.some(x=>rows.some(r=>r.tabId===x.tabId&&r.chatKey===null));
   // A same-route loading hint can only reduce manual authority, never grant it.
   const reload=!reason&&!session.halted&&session.settings?.mode==="manual"&&session.phase==="READY"&&session.rolloverScope&&previous.some(p=>p.scope===session.rolloverScope&&rows.some(r=>r.tabId===p.tabId&&r.windowId===p.windowId&&r.origin===p.origin&&r.reloading===true&&r.hintKey===session.chatKey&&r.hintScope===p.scope));
   if(reload){await sessions.pauseForReload(identityForKey(session.chatKey),session.id);continue}
   if(!reason&&sleeping){await sessions.suspend(identityForKey(session.chatKey),session.id);continue}
   await sessions.disrupt(identityForKey(session.chatKey),session.id,reason??(moved?"IDENTITY_CHANGED":unknown?"UNKNOWN_STATE":"TAB_CLOSED"));
  }
 }
 async function scan(){
  const epoch=stopEpoch;
  let rows,error;
  try{rows=await adapter.discover()}catch(e){
   error=e;
   // Even a recovered discovery failure invalidates any old pending handoff review.
   await sessions.invalidateHandoffs();
   if(transientDiscovery(e)&&!offline&&epoch===stopEpoch){
    const state=await sessions.list();
    const active=state.some(s=>s.id&&ACTIVE.has(s.phase)&&!s.halted);
    if(active)for(const ms of DISCOVERY_BACKOFF_MS){
     await delay(ms);
     if(offline||epoch!==stopEpoch)break;
     try{rows=await adapter.discover();error=null;break}catch(next){error=next;if(!transientDiscovery(next))break}
    }
   }
  }
  if(error){
   await reconcile([],offline||error?.message==="PERMISSION_DENIED"?"CONNECTION_LOST":DISRUPT.has(error?.message)?error.message:"UNKNOWN_STATE");
   if(protection)await protection.sync();
   throw error;
  }
  // An offline event can arrive during discovery, or a worker can start offline.
  // Native metadata does not prove connectivity. Never arm from these rows.
  if(offline){await sessions.invalidateHandoffs();await reconcile([],"CONNECTION_LOST")}
  else await reconcile(rows);
  known=new Map(rows.map(r=>[r.tabId,r]));
  return rows;
 }
 // At most one queued event-driven scan behind the currently running one.
 // A bounded set of IDs handles close events arriving while discovery is in flight.
 function tabEvent(id,change){
  if(change&&!["url","pendingUrl","status","discarded","frozen"].some(k=>Object.hasOwn(change,k)))return Promise.resolve();
  const explicit=typeof change?.url==="string"&&/^https:\/\/(chatgpt\.com|chat\.openai\.com)\//.test(change.url);
  if(!queuedEvents){
   const batch={ids:new Set(),force:false,promise:null};queuedEvents=batch;
   batch.promise=serial(async()=>{
    queuedEvents=null;
    if(batch.force||[...batch.ids].some(k=>known.has(k)))await scan();
   });
  }
  const batch=queuedEvents;
  if(explicit||batch.ids.size>=MAX_EVENT_KEYS){batch.force=true;batch.ids.clear()}
  else if(!batch.force)batch.ids.add(id);
  return batch.promise;
 }
 async function target(tabId,key){
  try{const row=await adapter.resolve(tabId,key);known.set(row.tabId,row);return row}catch(e){
   // Reconcile all remaining views before stopping a shared conversation.
   try{await scan()}catch{/* Preserve the original target error. */}
   throw e;
  }
 }
 async function list(){
  const rows=await scan(),state=await sessions.list(),r=await store.read();
  const pending=manualRollover?Object.entries(r.data.checkpoints).filter(([key,cp])=>cp.chatKey===key&&cp.transfer?.pending):[];
  // Candidate presentation is advisory and must not offer a known scope conflict.
  // Build the index only for a pending handoff; no extra discovery or page access.
  const scopeIndex=new Map();
  if(pending.length)for(const row of rows){
   const key=row.chatKey??row.hintKey,scope=row.scope??row.hintScope;
   if(!key)continue;
   let entry=scopeIndex.get(key);
   if(!entry){entry={scopes:new Set(),verified:new Set()};scopeIndex.set(key,entry)}
   if(scope!=null)entry.scopes.add(scope);
   if(row.identity&&row.chatKey===key)entry.verified.add(row.scope);
  }
  const handoffs=pending.map(([,cp])=>{
   const p=cp.transfer.pending,source=scopeIndex.get(cp.chatKey);
   const sourceSafe=!source||source.verified.has(p.scope)&&source.scopes.size===1&&source.scopes.has(p.scope);
   const candidates=!offline&&sourceSafe?rows.filter(row=>row.identity&&row.scope===p.scope&&scopeIndex.get(row.chatKey)?.scopes.size===1&&!p.excluded.includes(row.chatKey)&&!cp.transfer.history.includes(row.chatKey)&&!Object.hasOwn(r.data.checkpoints,row.chatKey)).map(row=>({tabId:row.tabId,chatKey:row.chatKey,title:row.title})):[];
   return {sourceKey:cp.chatKey,masterId:cp.session.id,operationId:p.id,phase:cp.session.phase,reason:cp.session.reason,count:cp.count,turnLimit:cp.settings.turnLimit,candidates};
  });
  const scopes=new Map(state.filter(s=>s.rolloverScope).map(s=>[s.chatKey,s.rolloverScope]));
  return {revision:r.revision,offline,handoffs,rows:rows.map(row=>({...publicRow(row),scopeMatchesSession:!scopes.has(row.chatKey)||scopes.get(row.chatKey)===row.scope,settings:row.identity?(r.data.chats[row.chatKey]?.settings??r.data.preferences.defaults):null,favorite:row.identity?(r.data.chats[row.chatKey]?.favorite??false):false})),sessions:state,capabilities:{manualPreparation:"AVAILABLE",manualRollover:manualRollover?"AVAILABLE":"BLOCKED",confirmed:liveSend&&confirmedEnabled()?"EXPERIMENTAL":"BLOCKED",automatic:automatic&&automaticEnabled()?"EXPERIMENTAL":"BLOCKED",providerState:"UNKNOWN"}};
 }
 async function preview(tabId,key,language,variant){
  const row=await target(tabId,key),r=await store.read();
  const selected=r.data.chats[row.chatKey]?.settings??r.data.preferences.defaults;
  return {...previewCommand(r.data,selected.commandId,language,variant),revision:r.revision,chatKey:row.chatKey,tabId:row.tabId,settings:selected};
 }
 async function armAutomatic(row,result,h){
  if(result.settings.mode!=="auto")return;
  try{
   guard(h);if(!automatic||!automaticEnabled()||!row.active)fail("MODE_BLOCKED");
   await automatic.arm({identity:row.identity,tabId:row.tabId,key:row.chatKey,id:result.id,text:result.text,confirmed:true});
   guard(h);kick();
  }catch(e){automatic?.cancel(row.chatKey,result.id);await sessions.disrupt(row.identity,result.id,"UNKNOWN_STATE");await protection?.sync();throw e}
 }
 async function revalidateActivation(tabId,key,identity,id){
  try{return await target(tabId,key)}catch(error){
   // A duplicate view can keep a conversation discoverable, but it cannot
   // validate the selected target of a just-committed activation.
   try{
    if(error?.message==="TAB_SUSPENDED")await sessions.suspend(identity,id);
    else await sessions.disrupt(identity,id,error?.message==="PERMISSION_DENIED"?"CONNECTION_LOST":DISRUPT.has(error?.message)?error.message:"UNKNOWN_STATE");
   }finally{if(protection)await protection.sync()}
   throw error;
  }
 }
 async function start(tabId,key,config,h){
  guard(h);const row=await target(tabId,key);guard(h);
  const result=await sessions.start(row.identity,config,row.scope);
  guard(h);
  // Navigation/closure during the durable write must not leave a falsely ready target.
  const fresh=await revalidateActivation(tabId,key,row.identity,result.id);
  guard(h);
  if(result.rolloverScope&&fresh.scope!==result.rolloverScope){await sessions.disrupt(row.identity,result.id,"IDENTITY_CHANGED");if(protection)await protection.sync();fail("ROLLOVER_SCOPE_MISMATCH")}
  if(protection)await protection.bind(fresh,result);
  await armAutomatic(fresh,result,h);guard(h);return result;
 }
 async function batchStart(items,epoch){
  if(!Array.isArray(items)||!items.length||items.length>500||new Set(items.map(x=>x?.chatKey)).size!==items.length)fail("INVALID_TARGETS");
  const out=[],canceled=new Set();batches.add(canceled);
  try{for(const item of items){
   const {tabId,chatKey,config}=item??{};
   try{
    const result=await serial(async()=>{
    if(epoch!==stopEpoch||canceled.has(chatKey))fail("SESSION_HALTED");
    if(config?.confirmed!==true)fail("SESSION_CONFIRMATION_REQUIRED");
    const p=await preview(tabId,chatKey,config.language,config.variant);
    if(p.settings?.mode==="auto")fail("MODE_BLOCKED");
    if(p.text!==config.expectedText||!p.settings||!config.expectedSettings||JSON.stringify(settings(p.settings))!==JSON.stringify(settings(config.expectedSettings)))fail("PREVIEW_MISMATCH");
    if(epoch!==stopEpoch||canceled.has(chatKey))fail("SESSION_HALTED");
    return start(tabId,chatKey,{expectedText:p.text,revision:p.revision,confirmed:true,language:config.language,variant:config.variant},{epoch,get canceled(){return canceled.has(chatKey)}});
    });out.push({chatKey,ok:true,data:result});
   }catch(e){out.push({chatKey,ok:false,error:typeof e?.message==="string"&&/^[A-Z_]{1,64}$/.test(e.message)?e.message:"SETTINGS_UNAVAILABLE"})}
  }
  return out;}finally{batches.delete(canceled)}
 }
 async function prepare(tabId,key,id,confirmed,h){
  guard(h);const row=await target(tabId,key);guard(h);
  const prepared=await sessions.prepare(row.identity,id,confirmed,row.scope);
  guard(h);const fresh=await target(tabId,key);guard(h);
  if(prepared.rolloverScope&&fresh.scope!==prepared.rolloverScope){await sessions.disrupt(row.identity,id,"IDENTITY_CHANGED");if(protection)await protection.sync();fail("ROLLOVER_SCOPE_MISMATCH")}
  return {...prepared,tabId:row.tabId,delivery:"NOT_SENT",providerState:"UNKNOWN"};
 }
 async function change(tabId,key,id,action,confirmed,h){
  if(action==="stop"||action==="pause"||action==="dismiss"){
   // These can only reduce/clear existing local state, even when its tab is closed.
   const identity=identityForKey(key);
   try{if(action==="stop")return await sessions.stop(identity,id);if(action==="pause")return await sessions.pause(identity,id);return await sessions.dismissIntervention(identity,id,confirmed)}finally{if(protection)await protection.sync()}
  }
  if(action!=="resume")fail("INVALID_TRANSITION");
  guard(h);const row=await target(tabId,key);guard(h);const result=await sessions.resume(row.identity,id,confirmed,row.scope);
  guard(h);const fresh=await revalidateActivation(tabId,key,row.identity,result.id);guard(h);
  if(result.rolloverScope&&fresh.scope!==result.rolloverScope){await sessions.disrupt(row.identity,id,"IDENTITY_CHANGED");if(protection)await protection.sync();fail("ROLLOVER_SCOPE_MISMATCH")}
  if(protection)await protection.bind(fresh,result);
  await armAutomatic(fresh,result,h);guard(h);return result;
 }
 // User-controlled local handoff; never creates, navigates, reads, or sends a chat.
 async function reserveRollover(tabId,key,id,{confirmed,safeState,revision,limitKind="none"},h){
  requireConnected();const rows=await scan(),row=await target(tabId,key);requireConnected();
  if(canceled(h))fail("SESSION_HALTED");
  if(conflictingScope(rows,key,row.scope))fail("ROLLOVER_SCOPE_MISMATCH");
  const excluded=[...new Set([key,...rows.map(r=>r.chatKey??r.hintKey).filter(Boolean)])];
  const result=await sessions.reserveRollover(row.identity,id,{scope:row.scope,excluded,confirmed,safeState,revision,limitKind});
  if(canceled(h)){try{await sessions.stop(row.identity,id)}finally{if(protection)await protection.sync()}fail("SESSION_HALTED")}
  if(protection)await protection.sync();
  if(canceled(h)){try{await sessions.stop(row.identity,id)}finally{if(protection)await protection.sync()}fail("SESSION_HALTED")}
  return result;
 }
 async function transferRollover(sourceKey,id,tabId,key,config,h){
  requireConnected();const row=await target(tabId,key);requireConnected();
  if(canceled(h))fail("SESSION_HALTED");
  // A deliberately closed source is supported: its durable reservation
  // retains the reviewed scope. A still-present source must not contradict
  // that scope or be an unverifiable loading/suspended view.
  const source=await sessions.status(identityForKey(sourceKey),id);
  const views=await adapter.discover();requireConnected();
  if(canceled(h))fail("SESSION_HALTED");
  const sourceViews=views.filter(v=>v.chatKey===sourceKey||v.hintKey===sourceKey);
  if(conflictingScope(sourceViews,sourceKey,source.rolloverScope)||sourceViews.length&&!sourceViews.some(v=>v.identity&&v.chatKey===sourceKey&&v.scope===source.rolloverScope))fail("ROLLOVER_SCOPE_MISMATCH");
  const fresh=await target(tabId,key);requireConnected();
  if(canceled(h))fail("SESSION_HALTED");
  if(fresh.scope!==row.scope||fresh.origin!==row.origin||fresh.windowId!==row.windowId)fail("IDENTITY_CHANGED");
  if(conflictingScope(views,key,row.scope))fail("ROLLOVER_SCOPE_MISMATCH");
  const result=await sessions.transferRollover(identityForKey(sourceKey),id,fresh.identity,{...config,scope:fresh.scope});
  if(canceled(h)){try{await sessions.stop(row.identity,id)}finally{if(protection)await protection.sync()}fail("SESSION_HALTED")}
  if(protection)await protection.sync();
  if(canceled(h)){try{await sessions.stop(row.identity,id)}finally{if(protection)await protection.sync()}fail("SESSION_HALTED")}
  // A committed handoff is paused; a later explicit resume revalidates target.
  return result;
 }
 async function copySettings(source,targets,expectedSettings){
  if(!Array.isArray(targets)||!targets.length||targets.length>500)fail("INVALID_TARGETS");
  const a=await target(source?.tabId,source?.chatKey),resolved=[];
  for(const t of targets)resolved.push((await target(t?.tabId,t?.chatKey)).identity);
  return {revision:(await store.copySettings(a.identity,resolved,expectedSettings)).revision};
 }
 return {
  list:()=>serial(list),
  preview:(tabId,key,language,variant)=>serial(()=>preview(tabId,key,language,variant)),
  start:(tabId,key,config)=>queueAction(key,key,h=>start(tabId,key,config,h)),
  batchStart:items=>{const epoch=stopEpoch;return batchStart(items,epoch)},
  emergencyStop:()=>{automatic?.cancel();liveSend?.invalidate();stopEpoch++;return serial(async()=>{try{return await sessions.emergencyStop()}finally{if(protection)await protection.failSafe()}})},
  prepare:(tabId,key,id,confirmed)=>queueAction(key,key,h=>prepare(tabId,key,id,confirmed,h),{masterId:id,kind:"prepare"}),
  change:(tabId,key,id,action,confirmed)=>{if(action==="resume")return queueAction(key,key,h=>change(tabId,key,id,action,confirmed,h),{masterId:id,kind:"resume"});if(action==="stop"||action==="pause"){automatic?.cancel(key,id);liveSend?.invalidate(undefined,key,id)}if(action==="stop"||action==="pause")for(const h of pendingActions)if((h.source===key||h.dest===key)&&h.masterId===id&&(action==="stop"||["prepare","resume"].includes(h.kind)))h.canceled=true;return serial(()=>change(tabId,key,id,action,confirmed))},
  liveSend:(tabId,key,id,text,confirmed)=>{requireConnected();if(!liveSend||!confirmedEnabled())fail("MODE_BLOCKED");return liveSend.send(tabId,key,id,text,confirmed)},
  focus:(tabId,key)=>serial(async()=>{const row=await target(tabId,key);try{return await adapter.focus(tabId,key,row)}catch(e){try{await scan()}catch{}throw e}}),
  save:(tabId,key,settings,favorite,revision)=>serial(async()=>{const r=await target(tabId,key);return {revision:(await store.saveChat(r.identity,settings,favorite,revision)).revision}}),
  setDefaults:(tabId,key,expected)=>serial(async()=>{const r=await target(tabId,key);return {revision:(await store.setDefaultsFromChat(r.identity,expected)).revision}}),
  reset:(tabId,key)=>serial(async()=>{const r=await target(tabId,key);return {revision:(await store.resetChat(r.identity)).revision}}),
  reserveRollover:(tabId,key,id,config)=>queueAction(key,key,h=>reserveRollover(tabId,key,id,config,h),{masterId:id}),
  transferRollover:(sourceKey,id,tabId,key,config)=>queueAction(sourceKey,key,h=>transferRollover(sourceKey,id,tabId,key,config,h),{masterId:id,operationId:config.operationId}),
  cancelRollover:(sourceKey,id,operationId)=>{for(const h of pendingActions)if(h.source===sourceKey&&h.masterId===id&&h.operationId===operationId)h.canceled=true;return serial(()=>sessions.cancelRollover(identityForKey(sourceKey),id,operationId).finally(()=>protection?.sync()))},
  copySettings:(source,targets,expectedSettings)=>serial(()=>copySettings(source,targets,expectedSettings)),
  stopSelected:keys=>{if(!Array.isArray(keys)||!keys.length||keys.length>500)return Promise.reject(Error("INVALID_TARGETS"));let identities;try{identities=Array.from(keys,(key,i)=>{if(!Object.hasOwn(keys,i))fail("INVALID_TARGETS");return identityForKey(key)})}catch(e){return Promise.reject(e)}for(const batch of batches)for(const key of keys)batch.add(key);cancelActions(keys);for(const key of keys){automatic?.cancel(key);liveSend?.invalidate(undefined,key)}return serial(()=>sessions.stopSelected(identities).finally(()=>protection?.sync()))},
  onTabChanged:tabEvent,
  onConnectionLost:()=>{offline=true;automatic?.cancel();stopEpoch++;return serial(async()=>{try{await sessions.invalidateHandoffs(true);await reconcile([],"CONNECTION_LOST")}finally{if(protection)await protection.failSafe()}})},
  onConnectionRestored:()=>{offline=false}, // A connectivity hint never resumes a session.
  onPermissionRemoved:removed=>{if(removed&&!(removed.origins?.length))return Promise.resolve();stopEpoch++;return serial(async()=>{await sessions.invalidateHandoffs(true);return scan()})}
 };
}
