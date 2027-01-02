import {verifiedChat,settings} from "../core/settings-schema.js";
import {sessionRecord,sessionError,validToken,transition,restartRecord,stopRecord} from "../core/session-record.js";
import {clockSample,waitState} from "../core/session-clock.js";
import {previewCommand} from "../prompts/library.js";
import {firstSegment,evaluateRollover,activeElapsed} from "../core/rollover-policy.js";
import {beginTransfer,commitTransfer} from "../core/rollover-transfer.js";
import {handoffSample,handoffReceipt} from "../core/rollover-evidence.js";
import {initialMonitor,monitorResponse,reserveResponse,limitKind} from "../core/response-monitor.js";
import {RESPONSE_START_TIMEOUT_MS,MAX_SLOW_GAP_MS} from "../core/continuation-lifecycle.js";
import {beginEvidence,advanceEvidence,evidenceExpired} from "../core/delivery-evidence.js";
const DISRUPTIONS=new Set(["IDENTITY_CHANGED","TAB_CLOSED","CONNECTION_LOST","USAGE_LIMIT","UNKNOWN_STATE","CONVERSATION_LENGTH_LIMIT","UNKNOWN_LIMIT"]);
const ACTIVE=new Set(["READY","WAITING","AWAITING_EVIDENCE"]);
const assert=(condition,code)=>{if(!condition)sessionError(code)};
export function createSessions(store,{
 clock={monotonic:()=>performance.now(),wall:()=>Date.now()},
 makeId=()=>crypto.randomUUID(),
 // Test-only capability. Production never enables or exposes evidence/reservation.
 syntheticEvidence=false,syntheticContinuation=false,manualRollover=false,liveConfirmed=false,liveAutomatic=false
}={}){
 let tail=Promise.resolve(),initialized=false,halted=false,stopFailed=false;
 const waits=new Map(),monitors=new Map(),proofs=new Map(),autoTransfers=new Map();
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 const update=fn=>store.updateSessionState(fn);
 const autoAllowed=()=>typeof liveAutomatic==="function"?liveAutomatic()===true:liveAutomatic===true;
 const confirmedAllowed=()=>typeof liveConfirmed==="function"?liveConfirmed()===true:liveConfirmed===true;
 const liveMode=mode=>mode==="confirm"&&confirmedAllowed()||mode==="auto"&&autoAllowed();
 const canRollover=cp=>!cp.settings.rollover.enabled||syntheticEvidence&&syntheticContinuation||manualRollover&&cp.settings.mode==="manual"&&cp.settings.rollover.method==="confirm";
 const clearLocal=key=>{waits.delete(key);monitors.delete(key);proofs.delete(key);autoTransfers.delete(key)};
 const latchStorageFailure=()=>{halted=true;stopFailed=true;waits.clear();monitors.clear();proofs.clear();autoTransfers.clear()};
 async function safetyWrite(fn){try{return await fn()}catch(error){if(!["SESSION_NOT_FOUND","SESSION_STALE","INVALID_TRANSITION"].includes(error?.message))latchStorageFailure();throw error}}
 function checked(d,key,id){
  const cp=d.checkpoints[key];
  assert(cp&&cp.chatKey===key&&cp.session,"SESSION_NOT_FOUND");
  assert(cp.session.id===id,"SESSION_STALE");
  return cp;
 }
 function replace(d,key,cp){return {...d,checkpoints:{...d.checkpoints,[key]:cp}}}
 function summary(cp){
  if(!cp.session)return {chatKey:cp.chatKey,count:cp.count,phase:"INTERVENTION_REQUIRED",reason:"LEGACY_CHECKPOINT",turnLimit:cp.settings.turnLimit};
  return {chatKey:cp.chatKey,id:cp.session.id,count:cp.count,masterId:cp.session.id,segmentIndex:cp.segment.index,segmentCount:cp.count-cp.segment.startCount,segmentActiveMs:cp.segment.activeMs,remainingTurns:cp.settings.turnLimit-cp.count,turnLimit:cp.settings.turnLimit,phase:cp.session.phase,reason:cp.session.reason,settings:{...cp.settings},text:cp.session.text,...(cp.transfer?{rolloverScope:cp.transfer.scope}:{}),...(cp.transfer?.pending?{rolloverPending:{id:cp.transfer.pending.id,scope:cp.transfer.pending.scope}}:{})};
 }
 async function init(){
  if(initialized)return;
  const current=await store.read();
  if(Object.values(current.data.checkpoints).some(cp=>cp.session&&(ACTIVE.has(cp.session.phase)||cp.transfer?.pending&&cp.session.phase==="PAUSED"))){
   await update(d=>({...d,checkpoints:Object.fromEntries(Object.entries(d.checkpoints).map(([k,cp])=>[k,restartRecord(cp)]))}));
  }
  initialized=true;
 }
 async function command(fn,reducing=false){
  // Initialization itself can require a durable restart reconciliation.
  // A failed safety-reducing request must latch even before its body runs.
  if(reducing)await safetyWrite(init);else await init();
  return fn();
 }
 function waitDecision(key,cp,now){
  const start=waits.get(key);return start&&start.id===cp.session.id&&now?waitState(start.sample,now,cp.settings.delaySeconds):{status:"CLOCK_CHANGED",remainingMs:0};
 }
 function sampleNow(){try{return clockSample(clock)}catch{return null}}
 async function refresh(key,id){
  const current=await store.read(),cp=checked(current.data,key,id);
  if(cp.session.phase!=="WAITING")return {cp,remainingMs:0};
  const state=waitDecision(key,cp,sampleNow());
  if(state.status==="WAITING")return {cp,remainingMs:state.remainingMs};
  const next=await update(d=>{
   const now=checked(d,key,id);assert(now.session.phase==="WAITING","INVALID_TRANSITION");
   return replace(d,key,state.status==="READY"?transition(now,"READY"):transition(now,"INTERVENTION_REQUIRED","CLOCK_CHANGED"));
  });
  waits.delete(key);return {cp:next.data.checkpoints[key],remainingMs:0};
 }
 // One read for all waiting targets; at most one checked write when deadlines expire.
 async function refreshWaits(current){
  const remaining=new Map(),due=new Map(),now=sampleNow();
  for(const [key,cp] of Object.entries(current.data.checkpoints)){
   if(cp.chatKey!==key||cp.session?.phase!=="WAITING")continue;
   const state=waitDecision(key,cp,now);
   if(state.status==="WAITING")remaining.set(key,state.remainingMs);
   else due.set(key,{id:cp.session.id,status:state.status});
  }
  if(!due.size)return {current,remaining};
  const next=await update(d=>{
   const checkpoints={...d.checkpoints};
   for(const [key,v] of due){const cp=checked(d,key,v.id);assert(cp.session.phase==="WAITING","INVALID_TRANSITION");checkpoints[key]=v.status==="READY"?transition(cp,"READY"):transition(cp,"INTERVENTION_REQUIRED","CLOCK_CHANGED")}
   return {...d,checkpoints};
  });
  for(const key of due.keys())waits.delete(key);
  return {current:next,remaining};
 }
 async function start(identity,{expectedText,revision,confirmed,variant="continue",language},scope){
  assert(confirmed===true,"SESSION_CONFIRMATION_REQUIRED");
  assert(!stopFailed,"SESSION_HALTED");
  const key=verifiedChat(identity),id=makeId();assert(validToken(id),"INVALID_SESSION");
  const result=await update((d,actualRevision)=>{
   assert(actualRevision===revision,"COMMAND_STALE");
   const previous=d.checkpoints[key];
   // An uncertain previous operation must not become a new active session by a retry.
   assert(!previous||previous.chatKey===key,"SESSION_IDENTITY_CONFLICT");
   assert(!previous||!previous.session||["STOPPED","COMPLETE"].includes(previous.session.phase),"SESSION_EXISTS");
   assert(!previous||previous.session||previous.count===0,"SESSION_REVIEW_REQUIRED");
   const snapshot=settings(d.chats[key]?.settings??d.preferences.defaults);
   assert(snapshot.mode==="manual"||(syntheticEvidence&&syntheticContinuation)||liveMode(snapshot.mode),"MODE_BLOCKED");
   // Only explicit local manual rollover is available in production; live modes remain blocked.
   assert(canRollover({settings:snapshot}),"ROLLOVER_UNAVAILABLE");
   const selected=previewCommand(d,snapshot.commandId,language??d.preferences.language,variant);
   assert(selected.status==="READY","MISSING_COMMAND");assert(selected.text===expectedText,"PREVIEW_MISMATCH");
   const cp={chatKey:key,count:0,settings:snapshot,segment:firstSegment(),session:sessionRecord({id,text:selected.text,phase:"READY",reason:"NONE",pending:null},0,snapshot.turnLimit)};
   // Native scope is an identity boundary, independent of rollover settings.
   if(scope!==undefined)cp.transfer={scope,history:[],pending:null};
   return replace(d,key,cp);
  });
  // Explicit fresh start clears emergency latch only after successful durable commit.
  halted=false;waits.delete(key);monitors.delete(key);proofs.delete(key);return summary(result.data.checkpoints[key]);
 }
 async function change(identity,id,action,confirmed,scope){
  const key=verifiedChat(identity);
  if(action==="resume"||action==="dismiss")assert(confirmed===true,"SESSION_CONFIRMATION_REQUIRED");
  if(action==="resume")assert(!stopFailed,"SESSION_HALTED");
  let result;
  try{result=await update(d=>{
   const cp=checked(d,key,id);let next;
   if(action==="pause"){
    assert(["READY","WAITING","AWAITING_EVIDENCE"].includes(cp.session.phase),"INVALID_TRANSITION");
    next=cp.session.phase==="AWAITING_EVIDENCE"?transition(cp,"INTERVENTION_REQUIRED","UNCERTAIN_OUTCOME"):transition(cp,"PAUSED");
   }else if(action==="resume"){
    assert(cp.session.phase==="PAUSED","INVALID_TRANSITION");
    assert(cp.settings.mode==="manual"||(syntheticEvidence&&syntheticContinuation)||liveMode(cp.settings.mode),"MODE_BLOCKED");
    assert(!cp.transfer?.pending,"ROLLOVER_REQUIRED");
    assert(!cp.transfer||cp.transfer.scope===scope,"ROLLOVER_SCOPE_MISMATCH");
    assert(canRollover(cp),"ROLLOVER_UNAVAILABLE");
    next=transition(cp,"READY");
    // Older manual checkpoints may not have a scope. Bind only on explicit
    // resume against a verified native target; never infer it on discovery.
    if(!cp.transfer&&scope!==undefined)next={...next,transfer:{scope,history:[],pending:null}};
   }else if(action==="dismiss"){
    assert(cp.session.phase==="INTERVENTION_REQUIRED","INVALID_TRANSITION");
    next=cp.transfer?.pending?stopRecord(cp):transition(cp,"STOPPED");
   }else if(action==="stop")next=stopRecord(cp);
   else sessionError("INVALID_TRANSITION");
   return replace(d,key,next);
  });}catch(error){
   if((action==="stop"||action==="pause")&&!["INVALID_TRANSITION","SESSION_NOT_FOUND","SESSION_STALE"].includes(error?.message)){halted=true;stopFailed=true;waits.clear();monitors.clear();proofs.clear()}
   throw error;
  }
  clearLocal(key);if(action==="resume")halted=false;
  return summary(result.data.checkpoints[key]);
 }
 function selectedKeys(identities){
  assert(Array.isArray(identities)&&identities.length>0&&identities.length<=500,"INVALID_TARGETS");
  return new Set(Array.from(identities,(identity,i)=>{assert(Object.hasOwn(identities,i),"INVALID_TARGETS");return verifiedChat(identity)}));
 }
 async function stopMany(keys=null){
  // Cancel every affected local deadline before touching storage; no new preparation on failure.
  const wasHalted=halted;
  halted=true;
  try{
   const next=await update(d=>({...d,checkpoints:Object.fromEntries(Object.entries(d.checkpoints).map(([k,cp])=>[k,keys===null||keys.has(k)?stopRecord(cp):cp]))}));
   for(const map of [waits,monitors,proofs,autoTransfers])for(const key of map.keys())if(keys===null||keys.has(key))map.delete(key);
   if(keys===null)stopFailed=false;
   if(keys!==null&&!stopFailed)halted=wasHalted;
   return Object.entries(next.data.checkpoints).filter(([k])=>keys===null||keys.has(k)).map(([,cp])=>summary(cp));
  }catch(error){stopFailed=true;waits.clear();monitors.clear();proofs.clear();throw error}
 }
 async function prepare(identity,id,confirmed,scope){
  assert(confirmed===true,"SESSION_CONFIRMATION_REQUIRED");assert(!halted,"SESSION_HALTED");
  const key=verifiedChat(identity),{cp}=await refresh(key,id);
  assert(cp.session.phase==="READY","INVALID_TRANSITION");
  assert(!cp.transfer?.pending,"ROLLOVER_REQUIRED");
  assert(!cp.transfer||cp.transfer.scope===scope,"ROLLOVER_SCOPE_MISMATCH");
  // Local preview only. This does not count a turn, send, copy or reserve delivery.
  return {kind:"LOCAL_PREPARATION",...summary(cp)};
 }
 async function reserve(identity,id,strict=false){
  assert(syntheticEvidence,"MODE_BLOCKED");assert(!halted,"SESSION_HALTED");
  const key=verifiedChat(identity);await refresh(key,id);
  const operation=makeId();assert(validToken(operation),"INVALID_SESSION");
  const next=await update(d=>{
   const cp=checked(d,key,id);assert(cp.session.phase==="READY","INVALID_TRANSITION");
   assert(strict?cp.settings.mode!=="manual":cp.settings.mode==="manual","MODE_BLOCKED");
   // Fixture turn-based devir is checked against the same durable total counter.
   // No second counter, no automatic transfer or provider interaction.
   if(cp.settings.rollover.enabled){const decision=evaluateRollover({policy:cp.settings.rollover,count:cp.count,goal:cp.settings.turnLimit,segment:cp.segment,phase:cp.session.phase,verified:true,connected:true,permitted:true,draft:"empty"});assert(decision.status==="NOT_DUE","ROLLOVER_REQUIRED");}
   return replace(d,key,transition(cp,"AWAITING_EVIDENCE","NONE",operation));
  });
  return {chatKey:key,sessionId:id,operationId:next.data.checkpoints[key].session.pending};
 }
 async function complete(identity,evidence,strict=false,liveGuard=null){
  assert(liveGuard?confirmedAllowed()||autoAllowed():syntheticEvidence,"MODE_BLOCKED");assert(!halted,"SESSION_HALTED");
  const key=verifiedChat(identity);
  assert(evidence&&evidence.verified===true&&evidence.chatKey===key&&validToken(evidence.sessionId)&&validToken(evidence.operationId),"INVALID_EVIDENCE");
  const current=await store.read(),cp=checked(current.data,key,evidence.sessionId);
  assert(cp.session.phase==="AWAITING_EVIDENCE"&&cp.session.pending===evidence.operationId,"EVIDENCE_STALE");
  let sample;try{sample=clockSample(clock)}catch{sample=null}
  const next=await update(d=>{
   if(liveGuard)liveGuard();
   const active=checked(d,key,evidence.sessionId);
   assert(active.session.phase==="AWAITING_EVIDENCE"&&active.session.pending===evidence.operationId,"EVIDENCE_STALE");
   assert(liveGuard?liveMode(active.settings.mode):strict?active.settings.mode!=="manual":active.settings.mode==="manual","MODE_BLOCKED");
   assert(active.count<active.settings.turnLimit,"INVALID_TRANSITION");
   const count=active.count+1;
   return replace(d,key,transition(active,count===active.settings.turnLimit?"COMPLETE":sample?"WAITING":"INTERVENTION_REQUIRED",count===active.settings.turnLimit||sample?"NONE":"CLOCK_CHANGED",null,count));
  });
  const saved=next.data.checkpoints[key];
  if(saved.session.phase==="WAITING")waits.set(key,{id:saved.session.id,sample});
  return summary(saved);
 }
 async function reserveLive(identity,id,{expectedText,confirmed,scope,mode="confirm"},guard){
  assert(liveMode(mode)&&confirmed===true,"MODE_BLOCKED");assert(!halted&&!stopFailed,"SESSION_HALTED");
  const key=verifiedChat(identity);await refresh(key,id);guard();
  const operationId=makeId();assert(validToken(operationId),"INVALID_SESSION");
  const next=await update(d=>{guard();const cp=checked(d,key,id);
   assert(cp.session.phase==="READY"&&cp.settings.mode===mode&&!cp.settings.rollover.enabled,"INVALID_TRANSITION");
   assert(cp.transfer?.scope===scope,"ROLLOVER_SCOPE_MISMATCH");assert(cp.session.text===expectedText,"PREVIEW_MISMATCH");
   return replace(d,key,transition(cp,"AWAITING_EVIDENCE","NONE",operationId));
  });
  return {operationId,text:next.data.checkpoints[key].session.text};
 }
 // Strict continuation contract is callable only in offline fixtures. No runtime message or live port.
 function elapsedSample(o){return o?{mono:o.mono,wall:o.wall,binding:o.documentId,active:!o.suspended&&o.connection==="online"&&o.draft==="empty"&&limitKind(o)==="none"&&(o.generating||o.ready)&&o.role!=="unknown"&&!!o.turn,verified:true}:null}
 async function recordElapsed(key,cp,previous,current){
  if(!cp.settings.rollover.enabled||!cp.settings.rollover.time)return cp;
  const segment=activeElapsed(cp.segment,elapsedSample(previous),elapsedSample(current));
  if(segment.activeMs===cp.segment.activeMs)return cp;
  const next=await update(d=>{const c=checked(d,key,cp.session.id);assert(ACTIVE.has(c.session.phase)&&c.segment.index===cp.segment.index&&c.segment.activeMs===cp.segment.activeMs,"SESSION_STALE");return replace(d,key,{...c,segment})});
  return next.data.checkpoints[key];
 }
 const rolloverDecision=(cp,o)=>evaluateRollover({policy:cp.settings.rollover,count:cp.count,goal:cp.settings.turnLimit,segment:cp.segment,phase:cp.session.phase,limitKind:limitKind(o),generating:o.generating,verified:!o.suspended,connected:o.connection==="online",permitted:true,draft:o.draft});
 function allowContinuation(){assert(syntheticEvidence&&syntheticContinuation,"MODE_BLOCKED");assert(!halted,"SESSION_HALTED")}
 async function observe(identity,id,observation){
  allowContinuation();const key=verifiedChat(identity);let {cp}=await refresh(key,id);
  assert(cp.settings.mode!=="manual"&&["READY","WAITING"].includes(cp.session.phase),"INVALID_TRANSITION");
  const old=monitors.get(key),next=monitorResponse(old?.id===id?old.state:initialMonitor(),observation,cp.settings.delaySeconds);
  if(next.blocked){await disrupt(identity,id,next.blocked);return {phase:"INTERVENTION_REQUIRED",reason:next.blocked}}
  cp=await recordElapsed(key,cp,old?.id===id?old.state.observation:null,next.observation);
  monitors.set(key,{id,state:next});
  const rollover=rolloverDecision(cp,next.observation);
  return {phase:next.lifecycle.phase,sequence:next.observation.sequence,rollover,ready:cp.session.phase==="READY"&&next.lifecycle.phase==="READY"&&["DISABLED","NOT_DUE"].includes(rollover.status)};
 }
 async function reserveContinuation(identity,id,{observation,confirmed,expectedText,reviewedSequence}){
  allowContinuation();const key=verifiedChat(identity),{cp}=await refresh(key,id),m=monitors.get(key);
  assert(cp.settings.mode!=="manual"&&cp.session.phase==="READY"&&m?.id===id,"INVALID_TRANSITION");
  assert(expectedText===cp.session.text,"PREVIEW_MISMATCH");
  if(cp.settings.mode==="confirm")assert(confirmed===true&&reviewedSequence===m.state.observation.sequence,"SESSION_CONFIRMATION_REQUIRED");
  let next;
  try{next=reserveResponse(m.state,observation,cp.settings.delaySeconds)}catch(error){
   // A fresh adverse observation revokes a prior ready/approval grant even when reservation fails.
   let observed;
   try{observed=monitorResponse(m.state,observation,cp.settings.delaySeconds)}catch{monitors.delete(key);throw error}
   if(observed.blocked)await disrupt(identity,id,observed.blocked);
   else monitors.set(key,{id,state:observed});
   throw error;
  }
  const updated=await recordElapsed(key,cp,m.state.observation,next.observation);
  // Retain the new sample even if the policy blocks the reservation. No stale approval reuse.
  monitors.set(key,{id,state:monitorResponse(m.state,observation,cp.settings.delaySeconds)});
  assert(["DISABLED","NOT_DUE"].includes(rolloverDecision(updated,next.observation).status),"ROLLOVER_REQUIRED");
  // Durable reservation before returning any attempt grant; no actual send is performed.
  const op=await reserve(identity,id,true);
  proofs.set(key,beginEvidence(op,next.observation));monitors.delete(key);
  return {...op,kind:"FIXTURE_ATTEMPT_RESERVED",text:cp.session.text,delivery:"NOT_SENT"};
 }
 async function checkContinuation(identity,id){
  allowContinuation();const key=verifiedChat(identity),proof=proofs.get(key);
  const {cp}=await refresh(key,id);
  if(cp.session.phase!=="AWAITING_EVIDENCE")return summary(cp);
  let now;try{now=clockSample(clock)}catch{now=null}
  if(!proof||proof.sessionId!==id||!now||evidenceExpired(proof,now))return disrupt(identity,id,"UNKNOWN_STATE");
  return summary(cp);
 }
 async function delivery(identity,event){
  allowContinuation();const key=verifiedChat(identity),proof=proofs.get(key);
  assert(proof,"EVIDENCE_STALE");
  let next;
  try{next=advanceEvidence(proof,event)}catch(e){
   if(e.message==="UNCERTAIN_OUTCOME"){await disrupt(identity,proof.sessionId,"UNKNOWN_STATE");return {phase:"INTERVENTION_REQUIRED",reason:"UNCERTAIN_OUTCOME"}}
   throw e;
  }
  const cp=checked((await store.read()).data,key,next.sessionId);
  assert(cp.session.phase==="AWAITING_EVIDENCE"&&cp.session.pending===next.operationId,"EVIDENCE_STALE");
  await recordElapsed(key,cp,proof.last,next.last);
  if(next.stage!=="COMPLETE"){proofs.set(key,next);return {stage:next.stage,counted:false}}
  try{
   const result=await complete(identity,{chatKey:key,sessionId:next.sessionId,operationId:next.operationId,verified:true},true);
   proofs.delete(key);
   // Preserve the completed response as the next observation baseline only for freshness;
   // the existing T06 WAITING deadline remains authoritative.
   monitors.set(key,{id:next.sessionId,state:monitorResponse(initialMonitor(),next.last,result.settings.delaySeconds)});
   return {...result,stage:"COMPLETE",counted:true};
  }catch(e){proofs.delete(key);monitors.delete(key);try{await disrupt(identity,next.sessionId,"UNKNOWN_STATE")}catch{}throw e}
 }
 async function reserveRollover(identity,id,{scope,excluded,confirmed,safeState,revision,limitKind="none"}){
  assert(manualRollover||syntheticEvidence&&syntheticContinuation,"ROLLOVER_UNAVAILABLE");
  assert(!halted&&!stopFailed,"SESSION_HALTED");
  const key=verifiedChat(identity),op=makeId();assert(validToken(op),"INVALID_ROLLOVER");
  // WAITING must expire before transfer, so remaining delay is never dropped.
  // The caller supplies a fresh revision from the reviewed source.
  const result=await update((d,rev)=>{
   assert(rev===revision,"COMMAND_STALE");const cp=checked(d,key,id);
   assert(canRollover(cp)&&cp.settings.rollover.method==="confirm","ROLLOVER_UNAVAILABLE");
   return replace(d,key,beginTransfer(cp,{id:op,scope,excluded,confirmed,safeState,limitKind}));
  });
  clearLocal(key);return summary(result.data.checkpoints[key]);
 }
 async function transferRollover(identity,id,candidate,{operationId,scope,confirmed,newChat,contextReady,safeState,revision}){
  assert(manualRollover||syntheticEvidence&&syntheticContinuation,"ROLLOVER_UNAVAILABLE");
  assert(!halted&&!stopFailed,"SESSION_HALTED");
  const key=verifiedChat(identity),dest=verifiedChat(candidate);
  const next=await update((d,rev)=>{
   assert(rev===revision,"COMMAND_STALE");
   const cp=checked(d,key,id);assert(canRollover(cp)&&cp.settings.rollover.method==="confirm","ROLLOVER_UNAVAILABLE");
   // Never overwrite any existing candidate checkpoint, even a completed one.
   assert(!Object.hasOwn(d.checkpoints,dest),"ROLLOVER_TARGET_CONFLICT");
   const moved=commitTransfer(cp,{id:operationId,candidate:dest,scope,confirmed,newChat,contextReady,safeState});
   const checkpoints={...d.checkpoints};delete checkpoints[key];checkpoints[dest]=moved;
   return {...d,checkpoints};
  });
  clearLocal(key);clearLocal(dest);return summary(next.data.checkpoints[dest]);
 }
 // Fixture-only until a trusted provider creation/context adapter exists.
 async function markAutoUncertain(key,id,operationId){
  await safetyWrite(()=>update(d=>{
   const cp=d.checkpoints[key];
   if(cp?.session?.id!==id||cp.transfer?.pending?.id!==operationId||cp.session.phase!=="PAUSED")return d;
   return replace(d,key,transition(cp,"INTERVENTION_REQUIRED","ROLLOVER_UNCERTAIN"));
  }));
 }
 async function reserveAutoRollover(identity,id,{scope,excluded,revision,previous,current,confirmed},guard){
  allowContinuation();
  assert(confirmed===true&&typeof guard==="function","SESSION_CONFIRMATION_REQUIRED");guard();
  const key=verifiedChat(identity),op=makeId();assert(validToken(op),"INVALID_ROLLOVER");
  const observed=handoffSample(previous,current,clockSample(clock),{allowLength:true});
  let reserved=false;
  try{
   const result=await update((d,rev)=>{
    guard();assert(!halted&&!stopFailed,"SESSION_HALTED");assert(rev===revision,"COMMAND_STALE");
    const cp=checked(d,key,id);
    assert(cp.settings.mode==="auto"&&cp.settings.rollover.method==="auto"&&cp.transfer?.scope===scope,"ROLLOVER_UNAVAILABLE");
    return replace(d,key,beginTransfer(cp,{id:op,scope,excluded,confirmed:true,safeState:true,limitKind:observed.limitKind,automatic:true}));
   });
   reserved=true;clearLocal(key);guard();
   autoTransfers.set(key,{sourceKey:key,masterId:id,operationId:op,scope,sourceDocumentId:observed.documentId,guard,revision:result.revision});
   return {...summary(result.data.checkpoints[key]),revision:result.revision};
  }catch(e){
   if(reserved){autoTransfers.delete(key);await markAutoUncertain(key,id,op)}
   throw e;
  }
 }
 async function transferAutoRollover(identity,id,candidate,{receipt,previous,current},guard){
  allowContinuation();const key=verifiedChat(identity),dest=verifiedChat(candidate),ticket=autoTransfers.get(key);
  assert(ticket&&ticket.masterId===id&&ticket.guard===guard,"EVIDENCE_STALE");
  autoTransfers.delete(key);
  try{
   guard();const observed=handoffSample(previous,current,clockSample(clock));
   handoffReceipt(receipt,ticket,{key:dest,documentId:observed.documentId});
   const result=await update((d,rev)=>{
    guard();assert(!halted&&!stopFailed,"SESSION_HALTED");assert(rev===ticket.revision,"COMMAND_STALE");
    const cp=checked(d,key,id);
    assert(cp.session.phase==="PAUSED"&&cp.session.reason==="ROLLOVER_PENDING"&&cp.settings.mode==="auto"&&cp.settings.rollover.method==="auto","INVALID_TRANSITION");
    assert(!Object.hasOwn(d.checkpoints,dest),"ROLLOVER_TARGET_CONFLICT");
    const moved=commitTransfer(cp,{id:ticket.operationId,candidate:dest,scope:ticket.scope,confirmed:true,newChat:true,contextReady:true,safeState:true});
    const checkpoints={...d.checkpoints};delete checkpoints[key];checkpoints[dest]=moved;
    return {...d,checkpoints};
   });
   clearLocal(key);clearLocal(dest);guard();
   return summary(result.data.checkpoints[dest]); // No dispatch or automatic rearm.
  }catch(e){await markAutoUncertain(key,id,ticket.operationId);throw e}
 }
 // Cancel is a reduction of authority, independent of host permission or target availability.
 async function invalidateHandoffs(force=false){autoTransfers.clear();return safetyWrite(async()=>{
  const current=await store.read();
  if(!Object.values(current.data.checkpoints).some(cp=>cp.transfer?.pending&&(force||cp.session.reason!=="ROLLOVER_UNCERTAIN")))return;
  // Explicit interruption invalidates any prior UI revision, even on a previously uncertain handoff.
  // Never abandon the reserved master or authorize a new target during interruption.
  await update(d=>({...d,checkpoints:Object.fromEntries(Object.entries(d.checkpoints).map(([key,cp])=>[key,cp.transfer?.pending?transition(cp,"INTERVENTION_REQUIRED","ROLLOVER_UNCERTAIN"):cp]))}));
 })}
 async function cancelRollover(identity,id,operationId){
  const key=verifiedChat(identity);
  let next;
  try{next=await update(d=>{
   const cp=checked(d,key,id);
   assert(validToken(operationId)&&cp.transfer?.pending?.id===operationId,"ROLLOVER_STALE");
   return replace(d,key,stopRecord(cp));
  })}catch(error){
   // A failed authority-reducing write must not leave a pending handoff executable.
   // A shared storage failure uses the same existing stop latch as emergency stop.
   if(!["SESSION_NOT_FOUND","SESSION_STALE","ROLLOVER_STALE"].includes(error?.message)){halted=true;stopFailed=true;waits.clear();monitors.clear();proofs.clear()}
   throw error;
  }
  clearLocal(key);return summary(next.data.checkpoints[key]);
 }
 async function suspend(identity,id,reload=false){
  const key=verifiedChat(identity);
  const next=await safetyWrite(()=>update(d=>{
   const cp=checked(d,key,id);
   if(!ACTIVE.has(cp.session.phase))return d;
   if(reload&&(cp.settings.mode!=="manual"||cp.session.phase!=="READY"))return replace(d,key,transition(cp,"INTERVENTION_REQUIRED",cp.session.phase==="AWAITING_EVIDENCE"?"UNCERTAIN_OUTCOME":"UNKNOWN_STATE"));
   return replace(d,key,cp.session.phase==="AWAITING_EVIDENCE"?transition(cp,"INTERVENTION_REQUIRED","UNCERTAIN_OUTCOME"):transition(cp,"PAUSED",reload?"RESTART_REQUIRES_USER":"TAB_SUSPENDED"));
  }));
  waits.delete(key);monitors.delete(key);proofs.delete(key);return summary(next.data.checkpoints[key]);
 }
 async function disrupt(identity,id,reason){
  assert(DISRUPTIONS.has(reason),"INVALID_TRANSITION");
  const key=verifiedChat(identity);
  const next=await safetyWrite(()=>update(d=>{
   const cp=checked(d,key,id);
   if(!ACTIVE.has(cp.session.phase))return d;
   return replace(d,key,transition(cp,"INTERVENTION_REQUIRED",cp.session.phase==="AWAITING_EVIDENCE"?"UNCERTAIN_OUTCOME":reason));
  }));
  waits.delete(key);monitors.delete(key);proofs.delete(key);return summary(next.data.checkpoints[key]);
 }
 async function revokeLiveMode(mode){
  assert(["confirm","auto"].includes(mode),"INVALID_CHOICE");
  const current=await safetyWrite(()=>store.read());
  if(!Object.values(current.data.checkpoints).some(cp=>cp.settings.mode===mode&&ACTIVE.has(cp.session?.phase)))return;
  await safetyWrite(()=>update(d=>{
   const checkpoints={...d.checkpoints};
   for(const [key,cp] of Object.entries(checkpoints))if(cp.settings.mode===mode&&ACTIVE.has(cp.session?.phase)){
    clearLocal(key);
    checkpoints[key]=cp.session.phase==="AWAITING_EVIDENCE"?transition(cp,"INTERVENTION_REQUIRED","UNCERTAIN_OUTCOME"):transition(cp,"PAUSED","RESTART_REQUIRES_USER");
   }
   return {...d,checkpoints};
  }));
 }
 async function nextLocalDeadline(){
  // Existing maps are the sole deadline source; no polling of stopped or manual-ready sessions.
  if(!waits.size&&!proofs.size)return null;
  const current=await store.read();let nearest=null;
  for(const [key,w] of waits){
   const cp=current.data.checkpoints[key];
   if(!cp?.session||cp.session.id!==w.id||cp.session.phase!=="WAITING"){waits.delete(key);continue}
   // Evaluated as a batch below using the same validated snapshot.
  }
  const evaluated=await refreshWaits(current);
  for(const remaining of evaluated.remaining.values())nearest=nearest===null?remaining:Math.min(nearest,remaining);
  for(const [key,p] of proofs){
   const cp=current.data.checkpoints[key];
   if(!cp?.session||cp.session.id!==p.sessionId||cp.session.phase!=="AWAITING_EVIDENCE"){proofs.delete(key);continue}
   let now;try{now=clockSample(clock)}catch{now=null}
   if(!now||evidenceExpired(p,now)){await disrupt({provider:"chatgpt",conversationId:key.slice(8),verified:true},p.sessionId,"UNKNOWN_STATE");continue}
   const limit=["RESERVED","DELIVERED"].includes(p.stage)?RESPONSE_START_TIMEOUT_MS:MAX_SLOW_GAP_MS;
   const remaining=Math.max(1,limit-(now.mono-p.last.mono)+1);nearest=nearest===null?remaining:Math.min(nearest,remaining);
  }
  return nearest;
 }
 return {
  revokeLiveMode:mode=>serial(()=>command(()=>revokeLiveMode(mode),true)),
  nextLocalDeadline:()=>serial(()=>command(nextLocalDeadline)),
  start:(identity,config,scope)=>serial(()=>command(()=>start(identity,config,scope))),
  pause:(identity,id)=>serial(()=>command(()=>change(identity,id,"pause"),true)),
  resume:(identity,id,confirmed,scope)=>serial(()=>command(()=>change(identity,id,"resume",confirmed,scope))),
  stop:(identity,id)=>serial(()=>command(()=>change(identity,id,"stop"),true)),
  dismissIntervention:(identity,id,confirmed)=>serial(()=>command(()=>change(identity,id,"dismiss",confirmed))),
  stopSelected:identities=>serial(()=>{const keys=selectedKeys(identities);return command(()=>stopMany(keys),true)}),
  emergencyStop:()=>serial(()=>command(()=>stopMany(),true)),
  prepare:(identity,id,confirmed,scope)=>serial(()=>command(()=>prepare(identity,id,confirmed,scope))),
  status:(identity,id)=>serial(()=>command(async()=>{const r=await refresh(verifiedChat(identity),id);return {...summary(r.cp),remainingMs:r.remainingMs,halted}})),
  list:()=>serial(()=>command(async()=>{const {current,remaining}=await refreshWaits(await store.read());const out=[];for(const [key,cp] of Object.entries(current.data.checkpoints)){if(cp.chatKey!==key){out.push({chatKey:key,phase:"INTERVENTION_REQUIRED",reason:"IDENTITY_CHANGED"});continue}if(cp.session){out.push({...summary(cp),remainingMs:remaining.get(key)??0,halted})}else out.push(summary(cp))}return out})),
  invalidateHandoffs:force=>serial(()=>command(()=>invalidateHandoffs(force),true)),
  cancelRollover:(identity,id,operationId)=>serial(()=>command(()=>cancelRollover(identity,id,operationId),true)),
  reserveRollover:(identity,id,config)=>serial(()=>command(()=>reserveRollover(identity,id,config))),
  transferRollover:(identity,id,candidate,config)=>serial(()=>command(()=>transferRollover(identity,id,candidate,config))),
  suspend:(identity,id)=>serial(()=>command(()=>suspend(identity,id),true)),
  pauseForReload:(identity,id)=>serial(()=>command(()=>suspend(identity,id,true),true)),
  disrupt:(identity,id,reason)=>serial(()=>command(()=>disrupt(identity,id,reason),true)),
  reserveLive:(identity,id,config,guard)=>serial(()=>command(()=>reserveLive(identity,id,config,guard))),
  completeLive:(identity,evidence,guard)=>serial(()=>command(()=>complete(identity,{...evidence,verified:true},true,guard))),
  // These are only enabled in offline fixtures. No runtime message invokes them.
  reserveAutoRolloverFixture:(identity,id,c,guard)=>serial(()=>command(()=>reserveAutoRollover(identity,id,c,guard))),
  transferAutoRolloverFixture:(identity,id,candidate,c,guard)=>serial(()=>command(()=>transferAutoRollover(identity,id,candidate,c,guard))),
  observeContinuationFixture:(identity,id,o)=>serial(()=>command(()=>observe(identity,id,o))),
  reserveContinuationFixture:(identity,id,c)=>serial(()=>command(()=>reserveContinuation(identity,id,c))),
  checkContinuationFixture:(identity,id)=>serial(()=>command(()=>checkContinuation(identity,id))),
  deliveryContinuationFixture:(identity,event)=>serial(()=>command(()=>delivery(identity,event))),
  reserveFixture:(identity,id)=>serial(()=>command(()=>reserve(identity,id))),
  completeFixture:(identity,evidence)=>serial(()=>command(()=>complete(identity,evidence)))
 };
}
