// Explicit, single user-approved UI submission. No provider endpoints or assistant text.
import {beginEvidence,advanceEvidence,evidenceExpired} from "../../core/delivery-evidence.js";
import {MAX_SAMPLE_GAP_MS,RESPONSE_START_TIMEOUT_MS} from "../../core/continuation-lifecycle.js";
const fail=code=>{throw Error(code)};
const token=x=>typeof x==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
const MAX_OPERATION_MS=600000;
const NATIVE_TIMEOUT_MS=5000;
// This function is serialized into the isolated world. It never returns message or draft text.
export async function livePageAction(expected,action,prompt,baseline,operationId,doc=globalThis.document,loc=globalThis.location){
 const unknown=()=>({status:"UNKNOWN"});
 try{
  const marker=Symbol.for("ol.confirmed-operation");
  const route=()=>["https://chatgpt.com","https://chat.openai.com"].includes(expected.origin)&&loc.origin===expected.origin&&loc.pathname.replace(/\/$/,"")===expected.path&&doc.readyState==="complete"&&doc.defaultView.navigator.onLine!==false;
  function cleanup(){const owned=doc.defaultView[marker];if(owned?.id===operationId){owned.controller.abort();owned.observer?.disconnect();doc.defaultView.clearTimeout(owned.timeout);delete doc.defaultView[marker]}}
  if(action==="cleanup"){cleanup();return {status:"CLEANED"}}
  if(action==="observe"&&(doc.defaultView[marker]?.id!==operationId||doc.defaultView[marker].interrupted))return unknown();
  if((action==="sample"||action==="submit")&&doc.defaultView[marker])return unknown();
  const visible=e=>{const s=doc.defaultView.getComputedStyle(e);return !e.closest('[inert],[hidden],[aria-hidden="true"]')&&e.getClientRects().length>0&&s.visibility==="visible"&&s.display!=="none"&&s.opacity!=="0"};
  const shown=(q,root=doc)=>Array.from(root.querySelectorAll(q)).filter(visible);
  const blocked=()=>shown('[role="alert"],[role="alertdialog"],[aria-modal="true"],[data-testid="error-message"],[data-testid="rate-limit-message"],[data-testid="conversation-limit-message"]').length>0;
  function inspect(verifyOwn=false){
   if(!route()||blocked())return null;
   const editors=shown('#prompt-textarea,[data-testid="prompt-textarea"]');
   if(editors.length!==1)return null;
   const editor=editors[0],form=editor.closest("form");
   if(!form||editor.disabled||editor.getAttribute("aria-disabled")==="true"||!(editor.tagName==="TEXTAREA"||editor.isContentEditable))return null;
   // Refuse attachments and rich/unknown editor content. Only own editor text is read.
   if(Array.from(form.querySelectorAll('input[type="file"]')).some(e=>e.files?.length)||shown('[data-testid*="attachment"],[data-testid*="file-preview"],[data-testid*="upload-preview"],[data-testid*="remove-file"]',form).length)return null;
   if(editor.tagName!=="TEXTAREA"&&Array.from(editor.querySelectorAll("*")).some(e=>!["P","BR","DIV"].includes(e.tagName)))return null;
   const draft=editor.tagName==="TEXTAREA"?editor.value:editor.innerText;
   const stops=shown('button[data-testid="stop-button"]'),sends=shown('button[data-testid="send-button"]',form);
   if(stops.length>1||sends.length>1||stops.length&&sends.length)return null;
   const enabled=e=>!!e&&!e.disabled&&e.getAttribute("aria-disabled")!=="true";
   if(stops.length&&!enabled(stops[0]))return null;
   const turns=doc.querySelectorAll('main [data-message-author-role]');
   const last=[];
   // Only the last two visible turn identities; no assistant text, HTML or history export.
   for(let i=turns.length-1;i>=0&&last.length<2;i--){
    const e=turns[i];if(!visible(e))continue;
    const role=e.getAttribute("data-message-author-role"),id=e.getAttribute("data-message-id")??e.closest("[data-message-id]")?.getAttribute("data-message-id");
    if(!["user","assistant"].includes(role)||typeof id!=="string"||!/^[a-zA-Z0-9_-]{1,100}$/.test(id)||last.some(x=>x.id===id))return null;
    last.push({e,role,id});
   }
   if(!last.length)return null;
   const user=last[0].role==="user"?last[0]:last[1]?.role==="user"?last[1]:null;
   // Equality only, for the newly submitted user message, never an assistant body.
   let match=false;
   if(verifyOwn&&user&&user.id!==baseline){
    const bodies=user.e.querySelectorAll(".whitespace-pre-wrap");
    match=bodies.length===1&&bodies[0].textContent===prompt;
   }
   const finished=last[0].role==="assistant"&&shown('button[data-testid="copy-turn-action-button"]',last[0].e.closest("[data-testid^=\"conversation-turn-\"]")??last[0].e).length===1;
   const empty=draft===""||editor.tagName!=="TEXTAREA"&&editor.textContent===""&&draft==="\n";
   return {editor,form,draft,empty,send:sends[0],enabled:enabled(sends[0]),generating:stops.length===1,role:last[0].role,turn:last[0].id,user:user?.id??"",match,finished};
  }
  const first=inspect(action==="observe");if(!first)return unknown();
  if(action==="sample"||action==="observe"){
   const out={status:"OK",role:first.role,turn:first.turn,user:first.user,match:first.match,generating:first.generating,ready:!first.generating&&first.empty&&first.finished,draft:first.empty?"empty":"occupied"};
   const seen=action==="observe"?doc.defaultView[marker]?.generation:null;
   if(seen&&first.role==="assistant"&&first.turn===seen.turn&&first.user===seen.user&&first.match){
    const age=doc.defaultView.performance.now()-seen.mono,wallAge=Date.now()-seen.wall;
    if(age>=0&&age<=5000&&wallAge>=0&&Math.abs(age-wallAge)<=2000)out.started={turn:seen.turn,user:seen.user,age,wallAge};
   }
   return out;
  }
  if(action!=="submit"||!first.empty||first.generating||!first.finished||first.role!=="assistant"||first.turn!==baseline||typeof prompt!=="string"||!prompt||prompt.length>4000)return unknown();
  // Install an intervention fence before the first asynchronous authorization.
  // No keystrokes or message content retained, and no provider traffic.
  const controller=new doc.defaultView.AbortController(),owned={id:operationId,controller,interrupted:false,timeout:null,observer:null,generation:null,clicked:false};
  doc.defaultView[marker]=owned;
  const interrupt=e=>{if(e.isTrusted)owned.interrupted=true};
  const inEditor=e=>e.target===first.editor||first.editor.contains(e.target);
  let inserting=false; // The synchronous browser editor API may emit trusted input itself.
  const editorInput=e=>{if(!inserting&&inEditor(e))interrupt(e)};
  doc.addEventListener("input",editorInput,{capture:true,signal:controller.signal});
  doc.addEventListener("beforeinput",editorInput,{capture:true,signal:controller.signal});
  doc.addEventListener("click",e=>{if(e.target?.closest?.('button[data-testid="stop-button"],button[data-testid="send-button"],button[data-testid*="regenerate"],button[data-testid*="edit-message"]'))interrupt(e)},{capture:true,signal:controller.signal});
  doc.addEventListener("keydown",e=>{if(e.key==="Enter"&&inEditor(e))interrupt(e)},{capture:true,signal:controller.signal});
  doc.defaultView.addEventListener("pagehide",cleanup,{once:true,signal:controller.signal});
  owned.timeout=doc.defaultView.setTimeout(cleanup,600000);
  const grantedAt=doc.defaultView.performance.now(),grantedWall=Date.now();
  const stillOwned=()=>doc.defaultView[marker]===owned&&!owned.interrupted;
  const freshGrant=()=>{const m=doc.defaultView.performance.now()-grantedAt,w=Date.now()-grantedWall;return stillOwned()&&m>=0&&m<=5000&&w>=0&&Math.abs(m-w)<=2000};
  // Background grants a single exact document-bound attempt, after durable reservation.
  const grant=await chrome.runtime.sendMessage({version:1,type:"live.authorize",operationId});
  if(grant?.ok!==true||!freshGrant())return unknown();
  const fresh=inspect();if(!fresh||fresh.editor!==first.editor||!fresh.empty||fresh.generating||!fresh.finished||fresh.role!=="assistant"||fresh.turn!==baseline||fresh.user!==first.user)return unknown();
  // Only the empty editor; never select, replace or clear a user's draft.
  fresh.editor.focus();
  if(doc.activeElement!==fresh.editor||!freshGrant())return unknown();
  const focused=inspect();if(!focused||focused.editor!==fresh.editor||!focused.empty||focused.generating||!focused.finished||focused.turn!==baseline||focused.user!==first.user)return unknown();
  // Suppress only our synchronous insertion input event, never clicks/keys or later input.
  inserting=true;
  try{
   if(fresh.editor.tagName==="TEXTAREA"){
    const setter=Object.getOwnPropertyDescriptor(doc.defaultView.HTMLTextAreaElement.prototype,"value")?.set;
    if(!setter)return unknown();setter.call(fresh.editor,prompt);fresh.editor.dispatchEvent(new doc.defaultView.Event("input",{bubbles:true}));
   }else{
    const selection=doc.getSelection();if(!selection||!selection.isCollapsed||!fresh.editor.contains(selection.anchorNode)||!fresh.editor.contains(selection.focusNode))return unknown();
    if(!doc.execCommand("insertText",false,prompt))return unknown();
   }
  }finally{inserting=false}
  // Let the normal editor update its send control; no timeout-driven submission.
  await Promise.resolve();
  const filled=inspect();
  if(!freshGrant()||!filled||filled.editor!==fresh.editor||filled.draft!==prompt||filled.generating||!filled.finished||filled.turn!==baseline||filled.user!==first.user||!filled.enabled)return unknown();
  // Recheck the single grant immediately before click, so a queued stop can revoke it.
  const commit=await chrome.runtime.sendMessage({version:1,type:"live.commit",operationId});
  if(commit?.ok!==true||!freshGrant())return unknown();
  const final=inspect();
  if(!final||final.editor!==fresh.editor||final.draft!==prompt||final.generating||!final.finished||final.turn!==baseline||final.user!==first.user||!final.enabled)return unknown();
  // Capture a genuine short generation between background samples. Only changes to
  // controls or turn containers qualify; token/character-data updates are ignored.
  const relevant='button[data-testid="stop-button"],[data-message-author-role],[data-message-id]';
  const matches=n=>n.nodeType===1&&(n.matches(relevant)||!!n.querySelector(relevant));
  const capture=()=>{
   if(!stillOwned()||!owned.clicked||owned.generation)return;
   const v=inspect(true);
   if(v?.generating&&v.role==="assistant"&&v.turn!==baseline&&v.user&&v.user!==first.user&&v.match&&v.empty)
    owned.generation={turn:v.turn,user:v.user,mono:doc.defaultView.performance.now(),wall:Date.now()};
  };
  owned.observer=new doc.defaultView.MutationObserver(records=>{
   if(records.some(r=>r.type==="attributes"||[...r.addedNodes,...r.removedNodes].some(matches)))capture();
  });
  owned.observer.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:["data-message-id","data-message-author-role","data-testid","disabled","aria-disabled","hidden","aria-hidden"]});
  if(!freshGrant())return unknown();
  owned.clicked=true;
  final.send.click();
  capture();
  return {status:"ATTEMPTED"};
 }catch{return unknown()}finally{
  // An unsuccessful pre-click path must not leave a page reservation behind.
  if(action==="submit"){const m=Symbol.for("ol.confirmed-operation"),o=doc.defaultView[m];if(o?.id===operationId&&!o.clicked){o.controller.abort();o.observer?.disconnect();doc.defaultView.clearTimeout(o.timeout);delete doc.defaultView[m]}}
 }
}
function snapshot(v){
 if(!v||v.status!=="OK"||Object.keys(v).length!==8+(Object.hasOwn(v,"started")?1:0)||!["user","assistant"].includes(v.role)||!token(v.turn)||!(v.user===""||token(v.user))||!["empty","occupied"].includes(v.draft)||!["match","generating","ready"].every(k=>typeof v[k]==="boolean")||v.ready&&(v.generating||v.draft!=="empty"))fail("LIVE_PROBE_UNAVAILABLE");
 if(v.started!==undefined){const e=v.started;if(!e||Object.keys(e).length!==4||!token(e.turn)||!token(e.user)||e.turn!==v.turn||e.user!==v.user||v.role!=="assistant"||!v.match||!Number.isFinite(e.age)||!Number.isFinite(e.wallAge)||e.age<0||e.age>5000||e.wallAge<0||Math.abs(e.age-e.wallAge)>2000)fail("INVALID_EVIDENCE")}
 return v;
}
export function createLiveSend({adapter,permissions,execute,sessions,extensionId,automaticEnabled=false,confirmedEnabled=false,nativeTimeoutMs=NATIVE_TIMEOUT_MS,delay=ms=>new Promise(r=>setTimeout(r,ms)),clock={monotonic:()=>performance.now(),wall:()=>Date.now()}}){
 const active=new Map();
 const autoAllowed=()=>typeof automaticEnabled==="function"?automaticEnabled()===true:automaticEnabled===true;
 const confirmAllowed=()=>typeof confirmedEnabled==="function"?confirmedEnabled()===true:confirmedEnabled===true;
 const cancel=t=>{t.canceled=true;t.controller.abort()};
 const guard=t=>{if(t.canceled||active.get(t.key)!==t||!(t.mode==="auto"?autoAllowed():confirmAllowed()))fail("SESSION_HALTED");t.authority?.()};
 // A native Promise may never settle. Timeout or cancellation revokes the ticket;
 // late native results are ignored, never retried. Cleanup has its own bounded attempt.
 function bounded(t,fn){
  if(t)guard(t);
  let tCleanup;
  return new Promise((resolve,reject)=>{
   const signal=t?.controller.signal;
   let timer;
   const abort=()=>reject(Error("SESSION_HALTED"));
   signal?.addEventListener("abort",abort,{once:true});
   timer=setTimeout(()=>{reject(Error("LIVE_PROBE_UNAVAILABLE"));if(t)cancel(t)},nativeTimeoutMs);
   Promise.resolve().then(()=>{if(t)guard(t);return fn()}).then(resolve,reject);
   // Finalization is attached by the outer promise below.
   // The callback is removed even when the underlying native call is still pending.
   // Store a local cleanup closure rather than retaining tickets globally.
   const done=()=>{clearTimeout(timer);signal?.removeEventListener("abort",abort)};
   tCleanup=done;
  }).finally(()=>tCleanup?.());
 }
 async function allowed(t){if(!await bounded(t,()=>permissions.contains({permissions:["scripting"]})))fail("PERMISSION_DENIED")}
 async function verify(t){guard(t);await allowed(t);guard(t);const r=await bounded(t,()=>adapter.resolve(t.tabId,t.key));guard(t);
  if(r.scope!==t.row.scope||r.origin!==t.row.origin||r.windowId!==t.row.windowId)fail("IDENTITY_CHANGED");
  return r;
 }
 async function read(t,action,docId){
  await verify(t);const target=docId?{tabId:t.tabId,documentIds:[docId]}:{tabId:t.tabId,frameIds:[0]};
  const results=await bounded(t,()=>execute({target,world:"ISOLATED",func:livePageAction,args:[t.expected,action,t.text??"",t.baseline??"",t.op?.operationId??""]}));
  guard(t);const x=Array.isArray(results)&&results.length===1?results[0]:null;
  if(x?.frameId!==0||!token(x.documentId)||docId&&docId!==x.documentId)fail("IDENTITY_CHANGED");
  await verify(t);return x;
 }
 function observation(t,s,role=s.role,turn=s.turn){
  return {sequence:++t.sequence,mono:clock.monotonic(),wall:clock.wall(),generating:role==="assistant"&&s.generating,ready:s.ready,suspended:false,role,turn,draft:s.draft,connection:"online",limit:false,documentId:t.docId};
 }
 async function cleanup(t){if(!t.op||!t.docId)return;try{await bounded(null,()=>execute({target:{tabId:t.tabId,documentIds:[t.docId]},world:"ISOLATED",func:livePageAction,args:[t.expected,"cleanup","","",t.op.operationId]}))}catch{/* Document timeout/pagehide also cleans up. */}}
 async function uncertain(t){if(t.op||t.reserving)try{const state=await sessions.status(t.row.identity,t.id);if(state.phase==="AWAITING_EVIDENCE")await sessions.disrupt(t.row.identity,t.id,"UNKNOWN_STATE")}catch{/* storage latch or restart retains the uncertain reservation */}}
 async function monitor(t,proof){
  try{
   while(true){
    guard(t);const now={mono:clock.monotonic(),wall:clock.wall()};
    if(now.mono-t.started>MAX_OPERATION_MS||evidenceExpired(proof,now))fail("UNCERTAIN_OUTCOME");
    const s=snapshot((await read(t,"observe",t.docId)).result);
    const after={mono:clock.monotonic(),wall:clock.wall()};
    if(after.mono-t.started>MAX_OPERATION_MS||evidenceExpired(proof,after))fail("UNCERTAIN_OUTCOME");
    if(s.draft!=="empty")fail("UNCERTAIN_OUTCOME");
    const event=(kind,o)=>({kind,...t.op,deliveryId:t.op.operationId,observation:o});
    // A page-side event is a real earlier observation, not a synthetic current generating flag.
    const captured=!s.generating&&s.started?{mono:clock.monotonic()-s.started.age,wall:clock.wall()-s.started.wallAge}:null;
    const startedSample=(role,turn)=>{const o=observation(t,{...s,generating:true,ready:false},role,turn);return captured?{...o,...captured}:o};
    if(proof.stage==="RESERVED"&&s.turn!==t.baseline){
     if(!s.match||!s.user||s.user===t.baseline||s.user===t.baselineUser)fail("UNCERTAIN_OUTCOME");
     proof=advanceEvidence(proof,event("DELIVERED",captured?startedSample("user",s.user):observation(t,s,"user",s.user)));
    }
    if(proof.stage!=="RESERVED"&&(!s.match||s.user!==proof.deliveredTurn))fail("UNCERTAIN_OUTCOME");
    if(proof.stage==="DELIVERED"&&s.role==="assistant"){
     if(!s.generating&&!captured)fail("UNCERTAIN_OUTCOME");
     proof=advanceEvidence(proof,event("STARTED",captured?startedSample(s.role,s.turn):observation(t,s)));
    }else if(["STARTED","STABILIZING"].includes(proof.stage)){
     proof=advanceEvidence(proof,event("COMPLETED",observation(t,s)));
     if(proof.stage==="COMPLETE"){guard(t);const state=await sessions.completeLive(t.row.identity,t.op,()=>guard(t));return t.mode==="auto"?{state,binding:{...t.binding,turn:proof.responseId,user:proof.deliveredTurn}}:state}
    }
    // No retries of a mutation; bounded observation only while a single attempt is pending.
    await bounded(t,()=>delay(1000));
   }
  }catch{await uncertain(t);return null}finally{await cleanup(t);if(active.get(t.key)===t)active.delete(t.key)}
 }
 async function send(tabId,key,id,expectedText,confirmed,automatic=null){
  if(confirmed!==true)fail("SESSION_CONFIRMATION_REQUIRED");
  if(!(automatic?autoAllowed():confirmAllowed()))fail("MODE_BLOCKED");
  if(active.has(key)||active.size>=10)fail("INVALID_TRANSITION");
  const t={tabId,key,id,sequence:0,canceled:false,grant:0,controller:new AbortController(),mode:automatic?"auto":"confirm",authority:automatic?.guard,binding:automatic?.binding};active.set(key,t);
  try{
   await allowed(t);t.row=await bounded(t,()=>adapter.resolve(tabId,key));guard(t);
   // Confirmed mode needs an active tab. An explicitly armed automatic lease
   // is pinned to its own document even after the user switches tabs.
   // No browser activation, refresh or fallback target is allowed.
   if(!t.row.active&&!automatic)fail("INVALID_TARGET");
   const session=await sessions.status(t.row.identity,id);guard(t);
   if(session.halted||session.phase!=="READY"||session.settings.mode!==t.mode||session.settings.rollover.enabled||session.rolloverScope!==t.row.scope)fail("INVALID_TRANSITION");
   if(session.text!==expectedText)fail("PREVIEW_MISMATCH");
   t.expected={origin:t.row.origin,path:t.row.scope==="normal"?"/c/"+t.row.identity.conversationId:"/g/"+t.row.scope+"/c/"+t.row.identity.conversationId};
   if(automatic){const b=t.binding;if(!b||b.tabId!==tabId||b.key!==key||b.id!==id||b.scope!==t.row.scope||b.origin!==t.row.origin||b.windowId!==t.row.windowId||!token(b.documentId)||!token(b.turn))fail("IDENTITY_CHANGED")}
   const a=await read(t,"sample",t.binding?.documentId),s=snapshot(a.result);t.docId=a.documentId;t.baseline=s.turn;t.baselineUser=s.user;
   if(automatic&&(s.turn!==t.binding.turn||s.user!==t.binding.user))fail("IDENTITY_CHANGED");
   if(s.role!=="assistant"||s.generating||!s.ready||s.draft!=="empty")fail("INVALID_TRANSITION");
   const first=observation(t,s);
   await bounded(t,()=>delay(1500));const b=snapshot((await read(t,"sample",t.docId)).result),second=observation(t,b);
   if(b.turn!==s.turn||b.user!==s.user||b.role!=="assistant"||b.generating||!b.ready||b.draft!=="empty"||second.mono-first.mono<1500||second.mono-first.mono>MAX_SAMPLE_GAP_MS||Math.abs((second.wall-first.wall)-(second.mono-first.mono))>2000)fail("INVALID_TRANSITION");
   guard(t);t.reserving=true;const reserved=await sessions.reserveLive(t.row.identity,id,{expectedText,confirmed,scope:t.row.scope,mode:t.mode},()=>guard(t));
   t.op={chatKey:key,sessionId:id,operationId:reserved.operationId};t.text=reserved.text;
   const proof=beginEvidence(t.op,second);t.started=second.mono;t.startedWall=second.wall;
   const result=await read(t,"submit",t.docId);
   if(result.result?.status!=="ATTEMPTED"||Object.keys(result.result).length!==1||t.grant!==2)fail("UNCERTAIN_OUTCOME");
   t.job=monitor(t,proof);
   if(automatic)return await t.job;
   return {status:"AWAITING_EVIDENCE",delivery:"ATTEMPTED"};
  }catch(e){await uncertain(t);await cleanup(t);if(active.get(key)===t)active.delete(key);throw e}
 }
 async function authorize(message,sender){
  if(!message||Object.keys(message).length!==3||message.version!==1||!["live.authorize","live.commit"].includes(message.type)||!token(message.operationId)||sender?.id!==extensionId||sender.frameId!==0)return {ok:false};
  const t=[...active.values()].find(x=>x.op?.operationId===message.operationId);
  try{
   if(!t||sender.tab?.id!==t.tabId||sender.documentId!==t.docId||sender.origin!==t.expected.origin||new URL(sender.url).origin!==t.expected.origin||new URL(sender.url).pathname.replace(/\/$/,"")!==t.expected.path)fail("UNAUTHORIZED");
   const expected=message.type==="live.authorize"?0:1;
   const fresh=()=>{const elapsed=clock.monotonic()-t.started,wall=clock.wall()-t.startedWall;if(!Number.isFinite(elapsed)||!Number.isFinite(wall)||elapsed<0||elapsed>MAX_SAMPLE_GAP_MS||wall<0||Math.abs(elapsed-wall)>2000)fail("UNAUTHORIZED")};
   if(t.grant!==expected||t.authorizing)fail("UNAUTHORIZED");fresh();
   t.authorizing=true;
   try{const row=await verify(t);if(t.mode==="confirm"&&!row.active)fail("INVALID_TARGET");const state=await sessions.status(t.row.identity,t.id);guard(t);if(state.phase!=="AWAITING_EVIDENCE"||state.halted)fail("SESSION_HALTED");fresh();t.grant++;return {ok:true}}finally{t.authorizing=false}
  }catch{return {ok:false}}
 }
 // Capture only an explicit initial target. No send and no persisted authority.
 async function bindAutomatic(tabId,key,id,expectedText,authority){
  if(!autoAllowed())fail("MODE_BLOCKED");
  if(typeof authority!=="function"||active.has(key)||active.size>=10)fail("INVALID_TRANSITION");
  const t={tabId,key,id,mode:"auto",authority,controller:new AbortController()};active.set(key,t);
  try{
   await allowed(t);t.row=await bounded(t,()=>adapter.resolve(tabId,key));guard(t);
   const state=await sessions.status(t.row.identity,id);guard(t);
   if(!t.row.active||state.halted||state.phase!=="READY"||state.settings.mode!=="auto"||state.settings.rollover.enabled||state.rolloverScope!==t.row.scope||state.text!==expectedText)fail("INVALID_TRANSITION");
   t.expected={origin:t.row.origin,path:t.row.scope==="normal"?"/c/"+t.row.identity.conversationId:"/g/"+t.row.scope+"/c/"+t.row.identity.conversationId};
   const a=await read(t,"sample"),v=snapshot(a.result);
   if(v.role!=="assistant"||v.generating||!v.ready||v.draft!=="empty")fail("INVALID_TRANSITION");
   return {tabId,key,id,documentId:a.documentId,origin:t.row.origin,scope:t.row.scope,windowId:t.row.windowId,turn:v.turn,user:v.user};
  }finally{if(active.get(key)===t)active.delete(key)}
 }
 return {send:(...args)=>send(...args.slice(0,5)),bindAutomatic,sendAutomatic:(binding,text,authority)=>{
  if(!autoAllowed()||typeof authority!=="function")return Promise.reject(Error("MODE_BLOCKED"));
  return send(binding.tabId,binding.key,binding.id,text,true,{binding,guard:authority});
 },authorize,invalidateMode:mode=>{for(const t of active.values())if(t.mode===mode)cancel(t)},invalidate:(tabId,key,id)=>{for(const t of active.values())if((tabId===undefined||tabId===t.tabId)&&(key===undefined||key===t.key)&&(id===undefined||id===t.id))cancel(t)},settled:key=>active.get(key)?.job??Promise.resolve(null)};
}
