// Serialized into the isolated world, only on explicit user request.
// No chat messages, editor values, text, HTML, storage, events or clicks.
export function readLiveControls(expected,doc=globalThis.document,loc=globalThis.location){
 const unknown=()=>({state:"UNKNOWN"});
 try{
  if(!expected||!["https://chatgpt.com","https://chat.openai.com"].includes(loc.origin)||
    loc.pathname.replace(/\/$/,"")!==expected.path||doc.readyState!=="complete")return unknown();
  const visible=e=>{const style=doc.defaultView.getComputedStyle(e);return e.getClientRects().length>0&&style.visibility==="visible"&&style.display!=="none"&&style.opacity!=="0"};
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
export function createLiveProbe({adapter,permissions,execute}){
 const fail=code=>{throw Error(code)};
 async function allowed(){
  try{if(!await permissions.contains({permissions:["scripting"]}))fail("PERMISSION_DENIED")}catch(e){if(e?.message==="PERMISSION_DENIED")throw e;fail("LIVE_PROBE_UNAVAILABLE")}
 }
 return async(tabId,chatKey)=>{
  await allowed();const before=await adapter.resolve(tabId,chatKey);
  const id=before.identity.conversationId;
  const path=before.scope==="normal"?"/c/"+id:"/g/"+before.scope+"/c/"+id;
  let results;try{results=await execute({target:{tabId,frameIds:[0]},world:"ISOLATED",func:readLiveControls,args:[{path}]})}catch{fail("LIVE_PROBE_UNAVAILABLE")}
  await allowed();const after=await adapter.resolve(tabId,chatKey);
  if(after.scope!==before.scope||after.windowId!==before.windowId)fail("IDENTITY_CHANGED");
  const item=Array.isArray(results)&&results.length===1?results[0]:null,r=item?.result;
  if(item?.frameId!==0||!r||Object.keys(r).length!==1||!states.has(r.state))fail("LIVE_PROBE_UNAVAILABLE");
  return {state:r.state,authority:"NONE"};
 };
}
