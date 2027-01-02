// Browser-session-only journal for a future verified worker recovery path.
// A stored boundary is never a provider grant. No in-flight state is representable.
import {validToken} from "../core/session-record.js";
import {waitState} from "../core/session-clock.js";
import {MAX_SLOW_GAP_MS} from "../core/continuation-lifecycle.js";
export const BOUNDARY_KEY="ol.auto.boundary.v1";
const keyOk=k=>typeof k==="string"&&/^chatgpt:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(k);
const scopeOk=s=>s==="normal"||typeof s==="string"&&/^g-p-[0-9a-zA-Z_-]{1,128}$/.test(s);
const int=(v,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const exact=(v,keys)=>!!v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const fail=()=>{throw Error("EVIDENCE_STALE")};
const equal=(a,b)=>a===b||!!a&&!!b&&typeof a==="object"&&typeof b==="object"&&Array.isArray(a)===Array.isArray(b)&&(!Array.isArray(a)||a.length===b.length)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
export function validBoundary(r){
 if(!exact(r,["key","id","count","limit","delay","binding","since"])||!keyOk(r.key)||!validToken(r.id)||!int(r.count,1)||!int(r.limit,r.count+1)||!int(r.delay,3,300))return false;
 const b=r.binding,s=r.since;
 return exact(b,["tabId","key","id","documentId","origin","scope","windowId","turn","user"])&&
 b.key===r.key&&b.id===r.id&&int(b.tabId,0)&&int(b.windowId,0)&&scopeOk(b.scope)&&
 ["https://chatgpt.com","https://chat.openai.com"].includes(b.origin)&&[b.documentId,b.turn,b.user].every(validToken)&&
 exact(s,["mono","wall"])&&Number.isFinite(s.mono)&&s.mono>=0&&Number.isFinite(s.wall);
}
// Comparable monotonic timestamp across normal worker recreation; a wall/mono
// discontinuity is rejected below. Browser storage.session lifetime is separate.
export const browserClock=()=>({monotonic:()=>performance.timeOrigin+performance.now(),wall:()=>Date.now()});
export function matchBoundary(r,cp,now){
 if(!validBoundary(r)||!cp?.session||!now||!Number.isFinite(now.mono)||!Number.isFinite(now.wall))return false;
 if(cp.chatKey!==r.key||cp.session.id!==r.id||cp.count!==r.count||cp.settings?.turnLimit!==r.limit||cp.settings?.delaySeconds!==r.delay||
 cp.settings?.mode!=="auto"||cp.settings?.rollover?.enabled!==false||cp.transfer?.scope!==r.binding.scope||cp.transfer.pending!==null||
 !["WAITING","READY"].includes(cp.session.phase)||cp.session.pending!==null)return false;
 const state=waitState(r.since,now,r.delay);
 return state.status!=="CLOCK_CHANGED"&&now.mono-r.since.mono-r.delay*1000<=MAX_SLOW_GAP_MS;
}
// Capture the caller's metadata before crossing any asynchronous boundary.
function capture(r){
 try{const copy=structuredClone(r);return validBoundary(copy)?copy:null}catch{return null}
}
const conflict=(a,b)=>a.key===b.key||a.binding.tabId===b.binding.tabId||a.binding.documentId===b.binding.documentId;
export function createBoundaryJournal(area){
 let tail=Promise.resolve(),failed=false;
 const serial=fn=>{const result=tail.then(async()=>{if(failed)fail();try{return await fn()}catch(e){failed=true;throw e}});tail=result.catch(()=>{});return result};
 async function read(){
  if(!area?.get||!area?.set)fail();
  const v=(await area.get(BOUNDARY_KEY))[BOUNDARY_KEY];
  if(v===undefined)return [];
  if(!exact(v,["version","records"])||v.version!==1||!Array.isArray(v.records)||v.records.length>10||Object.keys(v.records).length!==v.records.length||!Array.from(v.records,(r,i)=>Object.hasOwn(v.records,i)&&validBoundary(r)).every(Boolean)||v.records.some((r,i)=>v.records.slice(0,i).some(x=>conflict(x,r))))fail();
  return v.records;
 }
 async function persist(records){
  const v={version:1,records};
  await area.set({[BOUNDARY_KEY]:v});
  if(!equal((await area.get(BOUNDARY_KEY))[BOUNDARY_KEY],v))fail();
 }
 return {
  list:()=>serial(read),
  save:input=>{
   const r=capture(input);
   return serial(async()=>{
    if(!r)fail();
    const rows=await read();
    if(rows.length>=10||rows.some(x=>conflict(x,r)))fail();
    await persist([...rows,r]);
   });
  },
  // Checked removal is required BEFORE a new external attempt, not after it.
  consume:input=>{
   const r=capture(input);
   return serial(async()=>{
    if(!r)fail();
    const rows=await read();
    if(!rows.some(x=>equal(x,r)))fail();
    await persist(rows.filter(x=>x.key!==r.key));
   });
  },
  revoke:({key,id,tabId}={})=>serial(async()=>{
   const rows=await read(),keep=rows.filter(r=>!((key===undefined||r.key===key)&&(id===undefined||r.id===id)&&(tabId===undefined||r.binding.tabId===tabId)));
   if(keep.length!==rows.length)await persist(keep);
  })
 };
}
