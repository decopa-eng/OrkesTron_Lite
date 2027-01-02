import {HOSTS,tabMetadata} from "../adapters/chatgpt/tabs.js";
export const PROTECTION_KEY="ol.protection.v1";
const EPOCH_KEY="ol.protection.epoch";
const ACTIVE=new Set(["READY","WAITING","AWAITING_EVIDENCE"]);
const ID=/^[a-zA-Z0-9_-]{1,100}$/;
const CHAT=/^chatgpt:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const isActive=s=>s&&ACTIVE.has(s.phase)&&!s.halted;
const validId=x=>typeof x==="string"&&ID.test(x);
const safeLease=v=>v&&Number.isSafeInteger(v.tabId)&&v.tabId>=0&&typeof v.chatKey==="string"&&CHAT.test(v.chatKey)&&validId(v.sessionId);
// Native storage may acknowledge a write late or return properties in a different order.
const equal=(a,b)=>a===b||!!a&&!!b&&typeof a==="object"&&typeof b==="object"&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
const read=(area,key)=>area.get(key).then(x=>x[key]);
export function createProtection({tabs,permissions,power,getPower=()=>power,local,session,sessions,makeId=()=>crypto.randomUUID()}){
 let tail=Promise.resolve(),ready=false,epoch=null,ledger=null,held=false,powerStatus="OFF",fault=null,verifiedCount=0,powerBlocked=false,powerRevision=0;
 const bindings=new Map();
 const serial=fn=>{const next=tail.then(fn);tail=next.catch(()=>{});return next};
 const snapshot=()=>({enabled:ledger?.enabled===true&&!powerBlocked,protectedTabs:verifiedCount,powerStatus,fault});
 async function persist(next){
  let error;try{await local.set({[PROTECTION_KEY]:next})}catch(e){error=e}
  const observed=await read(local,PROTECTION_KEY);
  if(!equal(observed,next))throw error??Error("PROTECTION_STORAGE_ERROR");
  ledger=next;
 }
 async function writeLease(lease,remove=false){
  const leases={...ledger.leases};
  if(remove)delete leases[lease.tabId];else leases[lease.tabId]=lease;
  await persist({...ledger,leases});
 }
 async function warn(code){fault=code;if(ledger&&ledger.warning!==code)await persist({...ledger,warning:code})}
 async function hasHost(){try{return await permissions.contains({origins:[...HOSTS]})}catch{return false}}
 async function hasPower(){try{const api=getPower();return !!api?.requestKeepAwake&&!!api?.releaseKeepAwake&&await permissions.contains({permissions:["power"]})}catch{return false}}
 async function releasePower(force=false){
  if(!held&&!force)return;
  try{
   const api=getPower();
   if(!api?.releaseKeepAwake&&held)throw Error("POWER_RELEASE_UNVERIFIED");
   if(api?.releaseKeepAwake){held=true;await api.releaseKeepAwake()}
   held=false;powerStatus="OFF";
  }catch{held=true;powerStatus="RELEASE_UNVERIFIED";fault="POWER_RELEASE_UNVERIFIED"}
 }
 async function getTab(id){
  // Absence of host metadata is not proof of closure or identity.
  try{return await tabs.get(id)}catch{return null}
 }
 function same(raw,lease){
  const r=tabMetadata(raw);
  return r&&r.tabId===lease.tabId&&r.hintKey===lease.chatKey&&(!raw.pendingUrl||raw.pendingUrl===raw.url);
 }
 async function releaseLease(lease){
  if(!await hasHost()){await warn("TAB_RESTORE_UNVERIFIED");return}
  const raw=await getTab(lease.tabId);
  // A failed read is not proof of closure. Keep the existing release
  // obligation until metadata returns or an explicit tab removal arrives.
  if(!raw||(raw.id===lease.tabId&&raw.incognito!==true&&
   ((raw.pendingUrl&&raw.pendingUrl!==raw.url)||raw.url===undefined||raw.url===null||raw.url===""))){await warn("TAB_RESTORE_UNVERIFIED");return}
  if(!same(raw,lease)){
   // Never write into a different or unverifiable tab. Keep a warning; no retry on another identity.
   await warn("TAB_RESTORE_UNVERIFIED");await writeLease(lease,true);return;
  }
  if(raw.autoDiscardable===true){await writeLease(lease,true);return}
  if(raw.autoDiscardable!==false){await warn("TAB_RESTORE_UNVERIFIED");return}
  try{
   // Tabs API offers no compare-and-swap; confirm immediately before and after mutation.
   const fresh=await getTab(lease.tabId);
   if(!same(fresh,lease)||fresh.autoDiscardable!==false){await warn("TAB_RESTORE_UNVERIFIED");return}
   await tabs.update(lease.tabId,{autoDiscardable:true});
   const after=await getTab(lease.tabId);
   if(!same(after,lease)||after.autoDiscardable!==true){await warn("TAB_RESTORE_UNVERIFIED");return}
   await writeLease(lease,true);
  }catch{await warn("TAB_RESTORE_UNVERIFIED")}
 }
 async function init(){
  if(ready)return;
  const raw=await read(local,PROTECTION_KEY);
  if(raw!==undefined&&(!raw||typeof raw.enabled!=="boolean"||!validId(raw.epoch)||!raw.leases||typeof raw.leases!=="object"||Array.isArray(raw.leases)||Object.keys(raw.leases).length>500||Object.entries(raw.leases).some(([k,v])=>!safeLease(v)||String(v.tabId)!==k)))throw Error("PROTECTION_STORAGE_ERROR");
  if(!session?.get||!session?.set)throw Error("PROTECTION_UNSUPPORTED");
  epoch=await read(session,EPOCH_KEY);
  if(!validId(epoch)){epoch=makeId();if(!validId(epoch))throw Error("PROTECTION_STORAGE_ERROR");await session.set({[EPOCH_KEY]:epoch});if(await read(session,EPOCH_KEY)!==epoch)throw Error("PROTECTION_STORAGE_ERROR")}
  ledger=raw??{epoch,enabled:false,leases:{},warning:null};
  fault=ledger.warning??null;
  await releasePower(true);
  if(ledger.epoch!==epoch){
   const warning=Object.keys(ledger.leases).length?"TAB_RESTORE_UNVERIFIED":fault;
   await persist({epoch,enabled:ledger.enabled,leases:{},warning});fault=warning;
  }else{
   if(!raw)await persist(ledger);
   // New worker never inherits active leases. Session service also pauses recovered sessions.
   for(const lease of Object.values(ledger.leases))await releaseLease(lease);
  }
  ready=true;
 }
 // Native discard protection is a tab property, but active ownership is
 // bound to the selected conversation route even for manual-only sessions.
 const matchesBinding=(r,b)=>!!r?.identity&&r.tabId===b.tabId&&r.chatKey===b.chatKey&&r.scope===b.scope&&r.origin===b.origin;
 async function acquire(binding){
  if(!await hasHost())return;
  const raw=await getTab(binding.tabId),r=tabMetadata(raw);
  if(!matchesBinding(r,binding))return;
  if(raw.autoDiscardable===false)return; // already protected by someone else; not owned
  if(raw.autoDiscardable!==true){fault="TAB_PROTECTION_UNSUPPORTED";return}
  if(Object.keys(ledger.leases).length>=500||ledger.leases[binding.tabId])return;
  await writeLease(binding); // durable intent before native mutation
  try{
   const fresh=await getTab(binding.tabId);
   if(!matchesBinding(tabMetadata(fresh),binding)||fresh.autoDiscardable!==true){await writeLease(binding,true);return}
   await tabs.update(binding.tabId,{autoDiscardable:false});
   const after=await getTab(binding.tabId);
   if(!matchesBinding(tabMetadata(after),binding)||after.autoDiscardable!==false){await releaseLease(binding);await warn("TAB_PROTECTION_UNVERIFIED")}
  }catch{await releaseLease(binding);await warn("TAB_PROTECTION_UNVERIFIED")}
 }
 async function reconcile(){
  // Reconcile a previously failed opt-out before honoring any stored preference.
  if(powerBlocked&&ledger.enabled)await persist({...ledger,enabled:false});
  const state=await sessions.list(),active=new Map(state.filter(isActive).map(s=>[s.chatKey,s]));
  const host=await hasHost();
  let valid=0;verifiedCount=0;
  for(const [key,b] of bindings){
   const r=host?tabMetadata(await getTab(b.tabId)):null;
   const owner=active.get(key);
   if(owner?.id!==b.sessionId||!matchesBinding(r,b)||owner.rolloverScope&&r.scope!==owner.rolloverScope){bindings.delete(key);continue}
   valid++;
  }
  for(const lease of Object.values(ledger.leases)){
   const b=bindings.get(lease.chatKey);
   if(!b||b.tabId!==lease.tabId||b.sessionId!==lease.sessionId){await releaseLease(lease);continue}
   const raw=await getTab(lease.tabId);
   if(same(raw,lease)&&raw.autoDiscardable===true)await writeLease(lease,true); // external override, no automatic reacquire
   else if(same(raw,lease)&&raw.autoDiscardable===false)verifiedCount++;
   else await warn("TAB_PROTECTION_UNVERIFIED");
  }
  // A failed release is an unresolved obligation, not a fresh request.
  // Retry only during ordinary reconciliation; never request again while uncertain.
  if(powerStatus==="RELEASE_UNVERIFIED"){
   await releasePower(true);
   if(powerStatus==="RELEASE_UNVERIFIED")return snapshot();
  }
  const permitted=await hasPower();
  if(powerBlocked||!ledger.enabled||!valid||!host||!permitted){
   await releasePower();
   if(!held&&powerStatus!=="RELEASE_UNVERIFIED")powerStatus=!powerBlocked&&ledger.enabled&&!permitted?"UNAVAILABLE":"OFF";
  }else if(!held){
   // A native request may take effect before an error reaches JS. Treat it as held
   // until release is acknowledged; otherwise a failed release can be forgotten.
   held=true;
   try{await getPower().requestKeepAwake("system");powerStatus="REQUESTED";if(powerBlocked)await releasePower()}catch{await releasePower(true);if(!held)powerStatus="UNAVAILABLE"}
  }
  return snapshot();
 }
 async function guarded(fn,onFailure=snapshot){
  try{await init();return await fn()}
  catch{bindings.clear();verifiedCount=0;await releasePower(true);if(ready&&ledger)for(const lease of Object.values(ledger.leases)){try{await releaseLease(lease)}catch{}}fault="PROTECTION_STORAGE_ERROR";return onFailure()}
 }
 return {
  sync:()=>serial(()=>guarded(reconcile)),
  bind:(row,state)=>serial(()=>guarded(async()=>{
   if(!row?.identity||!isActive(state)||row.chatKey!==state.chatKey||state.rolloverScope&&row.scope!==state.rolloverScope)return snapshot();
   const b={tabId:row.tabId,chatKey:row.chatKey,sessionId:state.id,scope:row.scope,origin:row.origin};if(!safeLease(b))return snapshot();
   const existing=bindings.get(b.chatKey);
   if(existing&&existing.sessionId===b.sessionId&&existing.tabId===b.tabId&&existing.scope===b.scope&&existing.origin===b.origin)return reconcile();
   bindings.set(b.chatKey,b);
   await reconcile();
   if(bindings.get(b.chatKey)===b)await acquire(b);
   return reconcile();
  })),
  setEnabled:value=>{
   if(typeof value!=="boolean")return serial(()=>guarded(async()=>{throw Error("INVALID_BOOLEAN")}));
   const revision=++powerRevision;powerBlocked=true;
   return serial(()=>guarded(async()=>{
    if(value&&revision===powerRevision&&!await hasPower()){
     // Denied enable must still reconcile an existing request and opt-out.
     await reconcile();
     if(powerStatus==="OFF")powerStatus="UNAVAILABLE";
     return snapshot();
    }
    const enable=value&&revision===powerRevision;
    await persist({...ledger,enabled:enable});
    if(enable&&revision===powerRevision)powerBlocked=false;
    return await reconcile();
   },()=>({...snapshot(),operationError:"PROTECTION_STORAGE_ERROR"})));
  },
  tabChanged:id=>serial(()=>guarded(async()=>{if(!ledger.leases[id]&&![...bindings.values()].some(b=>b.tabId===id))return snapshot();return reconcile()})),
  tabRemoved:id=>serial(()=>guarded(async()=>{
   if(!ledger.leases[id]&&![...bindings.values()].some(b=>b.tabId===id))return snapshot();
   for(const [k,b] of bindings)if(b.tabId===id)bindings.delete(k);
   if(ledger.leases[id])await writeLease(ledger.leases[id],true);
   return reconcile();
  })),
  status:()=>serial(()=>guarded(reconcile)),
  // Called on permission removal or when stop state cannot be read.
  failSafe:()=>serial(()=>guarded(async()=>{bindings.clear();await releasePower(true);return reconcile()}))
 };
}
