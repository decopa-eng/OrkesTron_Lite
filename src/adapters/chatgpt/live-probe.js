import {STABLE_MS,MAX_SAMPLE_GAP_MS} from "../../core/continuation-lifecycle.js";
// Serialized into the isolated world, only on explicit user request.
// No chat messages, editor values, text, HTML, storage, events or clicks.
export function readLiveControls(expected,doc=globalThis.document,loc=globalThis.location){
 const unknown=()=>({state:"UNKNOWN"});
 try{
  if(!expected||!["https://chatgpt.com","https://chat.openai.com"].includes(expected.origin)||loc.origin!==expected.origin||
    loc.pathname.replace(/\/$/,"")!==expected.path||doc.readyState!=="complete")return unknown();
  const visible=e=>{const style=doc.defaultView.getComputedStyle(e);return !e.closest('[inert],[hidden],[aria-hidden="true"]')&&e.getClientRects().length>0&&style.visibility==="visible"&&style.display!=="none"&&style.opacity!=="0"};
  const shown=selector=>Array.from(doc.querySelectorAll(selector)).filter(visible);
  const composer=shown('#prompt-textarea,[data-testid="prompt-textarea"]');
  const stop=shown('button[data-testid="stop-button"]');
  const send=shown('button[data-testid="send-button"]');
  if(composer.length!==1||stop.length>1||send.length>1||stop.length&&send.length)return unknown();
  const enabled=e=>!e.disabled&&e.getAttribute("aria-disabled")!=="true";
  if(stop.length===1)return {state:enabled(stop[0])?"GENERATING_HINT":"UNKNOWN"};
  if(send.length===1)return {state:enabled(send[0])?"SEND_CONTROL_ENABLED":"SEND_CONTROL_DISABLED"};
  return unknown();
 }catch{return unknown()}
}
const states=new Set(["UNKNOWN","GENERATING_HINT","SEND_CONTROL_ENABLED","SEND_CONTROL_DISABLED"]);
// Control-only comparison: no assistant turn, delivery, ready or completion authority.
export function compareLiveControls(first,second,elapsed,wallElapsed){
 if(!states.has(first)||!states.has(second)||!Number.isFinite(elapsed)||!Number.isFinite(wallElapsed)||
  elapsed<STABLE_MS||elapsed>MAX_SAMPLE_GAP_MS||wallElapsed<0||Math.abs(elapsed-wallElapsed)>2000||
  first==="UNKNOWN"||second==="UNKNOWN")return {state:"UNKNOWN",observation:"UNKNOWN",authority:"NONE"};
 const observation=first===second?"MATCHING_SAMPLES":first==="GENERATING_HINT"?"GENERATION_CONTROL_CHANGED":"CONTROL_CHANGED";
 return {state:second,observation,authority:"NONE"};
}
const docIdOk=id=>typeof id==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(id);
export function createLiveProbe({adapter,permissions,execute,delay=ms=>new Promise(resolve=>setTimeout(resolve,ms)),clock={monotonic:()=>performance.now(),wall:()=>Date.now()}}){
 const fail=code=>{throw Error(code)};
 // In-flight only, no persistent document history or polling.
 const active=new Map();
 async function allowed(){
  try{if(!await permissions.contains({permissions:["scripting"]}))fail("PERMISSION_DENIED")}catch(e){if(e?.message==="PERMISSION_DENIED")throw e;fail("LIVE_PROBE_UNAVAILABLE")}
 }
 const sample=()=>({mono:clock.monotonic(),wall:clock.wall()});
 async function probe(tabId,chatKey){
  if(!Number.isSafeInteger(tabId)||tabId<0||typeof chatKey!=="string")fail("INVALID_TARGET");
  if(active.has(tabId)||active.size>=10)fail("LIVE_PROBE_UNAVAILABLE");
  const ticket={canceled:false};active.set(tabId,ticket);
  const guard=()=>{if(ticket.canceled)fail("IDENTITY_CHANGED")};
  try{
   guard();await allowed();guard();const before=await adapter.resolve(tabId,chatKey);guard();
   const id=before.identity.conversationId,origin=before.origin;
   if(!["https://chatgpt.com","https://chat.openai.com"].includes(origin))fail("IDENTITY_CHANGED");
   const path=before.scope==="normal"?"/c/"+id:"/g/"+before.scope+"/c/"+id;
   const expected={origin,path};
   async function verify(){
    guard();await allowed();guard();const after=await adapter.resolve(tabId,chatKey);guard();
    if(after.scope!==before.scope||after.windowId!==before.windowId||after.origin!==origin||after.identity.conversationId!==id)fail("IDENTITY_CHANGED");
   }
   async function read(target){
    guard();let results;try{results=await execute({target,world:"ISOLATED",func:readLiveControls,args:[expected]})}catch{fail("LIVE_PROBE_UNAVAILABLE")}
    guard();const item=Array.isArray(results)&&results.length===1?results[0]:null,r=item?.result;
    if(item?.frameId!==0||!docIdOk(item.documentId)||!r||Object.keys(r).length!==1||!states.has(r.state))fail("LIVE_PROBE_UNAVAILABLE");
    return {documentId:item.documentId,state:r.state};
   }
   const first=await read({tabId,frameIds:[0]});const start=sample();await verify();
   if(first.state==="UNKNOWN")return {state:"UNKNOWN",observation:"UNKNOWN",authority:"NONE"};
   await delay(STABLE_MS);await verify();
   const second=await read({tabId,documentIds:[first.documentId]});const end=sample();await verify();
   if(first.documentId!==second.documentId)fail("IDENTITY_CHANGED");
   return compareLiveControls(first.state,second.state,end.mono-start.mono,end.wall-start.wall);
  }finally{active.delete(tabId)}
 }
 probe.invalidate=tabId=>{for(const [id,ticket] of active)if(tabId===undefined||tabId===id)ticket.canceled=true};
 return probe;
}
