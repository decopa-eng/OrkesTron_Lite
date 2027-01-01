import {previewCommand} from "../prompts/library.js";
const fail=code=>{throw Error(code)};
const ACTIVE=new Set(["READY","WAITING","AWAITING_EVIDENCE"]);
const DISRUPT=new Set(["IDENTITY_CHANGED","TAB_CLOSED","CONNECTION_LOST","UNKNOWN_STATE"]);
const publicRow=({identity,...row})=>row;
function identityForKey(key){
 if(typeof key!=="string"||!/^chatgpt:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(key))fail("INVALID_TARGET");
 return {provider:"chatgpt",conversationId:key.slice(8),verified:true};
}
export function createChatTargets({adapter,store,sessions,library}){
 let known=new Map(),tail=Promise.resolve();
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 async function reconcile(rows,reason){
  const open=new Set(rows.filter(x=>x.identity).map(x=>x.chatKey));
  const current=await sessions.list();
  for(const session of current){
   if(!session.id||!ACTIVE.has(session.phase)||open.has(session.chatKey))continue;
   const previous=[...known.values()].filter(x=>x.chatKey===session.chatKey);
   const moved=previous.some(x=>rows.some(r=>r.tabId===x.tabId&&r.chatKey!==null&&r.chatKey!==x.chatKey));
   const unknown=previous.some(x=>rows.some(r=>r.tabId===x.tabId&&r.chatKey===null));
   await sessions.disrupt(identityForKey(session.chatKey),session.id,reason??(moved?"IDENTITY_CHANGED":unknown?"UNKNOWN_STATE":"TAB_CLOSED"));
  }
 }
 async function scan(){
  let rows;try{rows=await adapter.discover()}catch(e){
   await reconcile([],e?.message==="PERMISSION_DENIED"?"CONNECTION_LOST":DISRUPT.has(e?.message)?e.message:"UNKNOWN_STATE");throw e;
  }
  await reconcile(rows);
  known=new Map(rows.map(r=>[r.tabId,r]));
  return rows;
 }
 async function target(tabId,key){
  try{const row=await adapter.resolve(tabId,key);known.set(row.tabId,row);return row}catch(e){
   // Reconcile all remaining views before stopping a shared conversation.
   try{await scan()}catch{/* Preserve the original target error. */}
   throw e;
  }
 }
 async function list(){
  const rows=await scan(),r=await store.read();
  return {revision:r.revision,rows:rows.map(row=>({...publicRow(row),settings:row.identity?(r.data.chats[row.chatKey]?.settings??r.data.preferences.defaults):null,favorite:row.identity?(r.data.chats[row.chatKey]?.favorite??false):false})),sessions:await sessions.list(),capabilities:{manualPreparation:"AVAILABLE",confirmed:"BLOCKED",automatic:"BLOCKED",providerState:"UNKNOWN"}};
 }
 async function preview(tabId,key,language,variant){
  const row=await target(tabId,key),r=await store.read();
  const selected=r.data.chats[row.chatKey]?.settings??r.data.preferences.defaults;
  return {...previewCommand(r.data,selected.commandId,language,variant),revision:r.revision,chatKey:row.chatKey,tabId:row.tabId};
 }
 async function start(tabId,key,config){
  const row=await target(tabId,key);
  const result=await sessions.start(row.identity,config);
  // Navigation/closure during the durable write must not leave a falsely ready target.
  await target(tabId,key);
  return result;
 }
 async function prepare(tabId,key,id,confirmed){
  const row=await target(tabId,key);
  const prepared=await sessions.prepare(row.identity,id,confirmed);
  await target(tabId,key);
  return {...prepared,tabId:row.tabId,delivery:"NOT_SENT",providerState:"UNKNOWN"};
 }
 async function change(tabId,key,id,action,confirmed){
  if(action==="stop"||action==="pause"||action==="dismiss"){
   // These can only reduce/clear existing local state, even when its tab is closed.
   const identity=identityForKey(key);
   if(action==="stop")return sessions.stop(identity,id);
   if(action==="pause")return sessions.pause(identity,id);
   return sessions.dismissIntervention(identity,id,confirmed);
  }
  if(action!=="resume")fail("INVALID_TRANSITION");
  const row=await target(tabId,key);return sessions.resume(row.identity,id,confirmed);
 }
 async function copySettings(source,targets){
  if(!Array.isArray(targets)||!targets.length||targets.length>500)fail("INVALID_TARGETS");
  const a=await target(source?.tabId,source?.chatKey),resolved=[];
  for(const t of targets)resolved.push((await target(t?.tabId,t?.chatKey)).identity);
  return {revision:(await store.copySettings(a.identity,resolved)).revision};
 }
 return {
  list:()=>serial(list),
  preview:(tabId,key,language,variant)=>serial(()=>preview(tabId,key,language,variant)),
  start:(tabId,key,config)=>serial(()=>start(tabId,key,config)),
  prepare:(tabId,key,id,confirmed)=>serial(()=>prepare(tabId,key,id,confirmed)),
  change:(tabId,key,id,action,confirmed)=>serial(()=>change(tabId,key,id,action,confirmed)),
  focus:(tabId,key)=>serial(async()=>{await target(tabId,key);try{return await adapter.focus(tabId,key)}catch(e){try{await scan()}catch{}throw e}}),
  save:(tabId,key,settings,favorite)=>serial(async()=>{const r=await target(tabId,key);return {revision:(await store.saveChat(r.identity,settings,favorite)).revision}}),
  reset:(tabId,key)=>serial(async()=>{const r=await target(tabId,key);return {revision:(await store.resetChat(r.identity)).revision}}),
  copySettings:(source,targets)=>serial(()=>copySettings(source,targets)),
  stopSelected:keys=>serial(()=>{if(!Array.isArray(keys)||!keys.length||keys.length>500)fail("INVALID_TARGETS");return sessions.stopSelected(keys.map(identityForKey))}),
  onTabChanged:(id,change)=>serial(async()=>{if(!known.has(id)&&!(change?.url&&/^https:\/\/(chatgpt\.com|chat\.openai\.com)\//.test(change.url)))return;if(change&&!("url" in change)&&!("pendingUrl" in change)&&!("status" in change)&&!("title" in change)&&!("discarded" in change))return;await scan()}),
  onPermissionRemoved:()=>serial(scan)
 };
}
