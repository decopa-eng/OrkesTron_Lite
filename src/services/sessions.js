import {verifiedChat,settings} from "../core/settings-schema.js";
import {sessionRecord,sessionError,validToken,transition,restartRecord,stopRecord} from "../core/session-record.js";
import {clockSample,waitState} from "../core/session-clock.js";
import {previewCommand} from "../prompts/library.js";
const DISRUPTIONS=new Set(["IDENTITY_CHANGED","TAB_CLOSED","CONNECTION_LOST","USAGE_LIMIT","UNKNOWN_STATE"]);
const ACTIVE=new Set(["READY","WAITING","AWAITING_EVIDENCE"]);
const assert=(condition,code)=>{if(!condition)sessionError(code)};
export function createSessions(store,{
 clock={monotonic:()=>performance.now(),wall:()=>Date.now()},
 makeId=()=>crypto.randomUUID(),
 // Test-only capability. Production never enables or exposes evidence/reservation.
 syntheticEvidence=false
}={}){
 let tail=Promise.resolve(),initialized=false,halted=false,stopFailed=false;
 const waits=new Map();
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 const update=fn=>store.updateSessionState(fn);
 function checked(d,key,id){
  const cp=d.checkpoints[key];
  assert(cp&&cp.chatKey===key&&cp.session,"SESSION_NOT_FOUND");
  assert(cp.session.id===id,"SESSION_STALE");
  return cp;
 }
 function replace(d,key,cp){return {...d,checkpoints:{...d.checkpoints,[key]:cp}}}
 function summary(cp){
  if(!cp.session)return {chatKey:cp.chatKey,count:cp.count,phase:"INTERVENTION_REQUIRED",reason:"LEGACY_CHECKPOINT",turnLimit:cp.settings.turnLimit};
  return {chatKey:cp.chatKey,id:cp.session.id,count:cp.count,turnLimit:cp.settings.turnLimit,phase:cp.session.phase,reason:cp.session.reason,settings:{...cp.settings},text:cp.session.text};
 }
 async function init(){
  if(initialized)return;
  const current=await store.read();
  if(Object.values(current.data.checkpoints).some(cp=>cp.session&&ACTIVE.has(cp.session.phase))){
   await update(d=>({...d,checkpoints:Object.fromEntries(Object.entries(d.checkpoints).map(([k,cp])=>[k,restartRecord(cp)]))}));
  }
  initialized=true;
 }
 async function command(fn){
  await init();
  return fn();
 }
 async function refresh(key,id){
  const current=await store.read(),cp=checked(current.data,key,id);
  if(cp.session.phase!=="WAITING")return {cp,remainingMs:0};
  let state;
  const start=waits.get(key);
  try{state=start&&start.id===id?waitState(start.sample,clockSample(clock),cp.settings.delaySeconds):{status:"CLOCK_CHANGED",remainingMs:0}}
  catch{state={status:"CLOCK_CHANGED",remainingMs:0}}
  if(state.status==="WAITING")return {cp,remainingMs:state.remainingMs};
  const next=await update(d=>{
   const now=checked(d,key,id);assert(now.session.phase==="WAITING","INVALID_TRANSITION");
   return replace(d,key,state.status==="READY"?transition(now,"READY"):transition(now,"INTERVENTION_REQUIRED","CLOCK_CHANGED"));
  });
  waits.delete(key);return {cp:next.data.checkpoints[key],remainingMs:0};
 }
 async function start(identity,{expectedText,revision,confirmed,variant="continue",language}){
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
   assert(snapshot.mode==="manual","MODE_BLOCKED");
   const selected=previewCommand(d,snapshot.commandId,language??d.preferences.language,variant);
   assert(selected.status==="READY","MISSING_COMMAND");assert(selected.text===expectedText,"PREVIEW_MISMATCH");
   const cp={chatKey:key,count:0,settings:snapshot,session:sessionRecord({id,text:selected.text,phase:"READY",reason:"NONE",pending:null},0,snapshot.turnLimit)};
   return replace(d,key,cp);
  });
  // Explicit fresh start clears emergency latch only after successful durable commit.
  halted=false;waits.delete(key);return summary(result.data.checkpoints[key]);
 }
 async function change(identity,id,action,confirmed){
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
    assert(cp.settings.mode==="manual","MODE_BLOCKED");
    next=transition(cp,"READY");
   }else if(action==="dismiss"){
    assert(cp.session.phase==="INTERVENTION_REQUIRED","INVALID_TRANSITION");
    next=transition(cp,"STOPPED");
   }else if(action==="stop")next=stopRecord(cp);
   else sessionError("INVALID_TRANSITION");
   return replace(d,key,next);
  });}catch(error){
   if((action==="stop"||action==="pause")&&!["INVALID_TRANSITION","SESSION_NOT_FOUND","SESSION_STALE"].includes(error?.message)){halted=true;stopFailed=true;waits.clear()}
   throw error;
  }
  waits.delete(key);if(action==="resume")halted=false;
  return summary(result.data.checkpoints[key]);
 }
 async function stopMany(identities=null){
  // Cancel every affected local deadline before touching storage; no new preparation on failure.
  const wasHalted=halted;
  halted=true;
  const keys=identities===null?null:new Set(identities.map(verifiedChat));
  try{
   const next=await update(d=>({...d,checkpoints:Object.fromEntries(Object.entries(d.checkpoints).map(([k,cp])=>[k,keys===null||keys.has(k)?stopRecord(cp):cp]))}));
   for(const key of waits.keys())if(keys===null||keys.has(key))waits.delete(key);
   if(keys===null)stopFailed=false;
   if(keys!==null&&!stopFailed)halted=wasHalted;
   return Object.entries(next.data.checkpoints).filter(([k])=>keys===null||keys.has(k)).map(([,cp])=>summary(cp));
  }catch(error){stopFailed=true;waits.clear();throw error}
 }
 async function prepare(identity,id,confirmed){
  assert(confirmed===true,"SESSION_CONFIRMATION_REQUIRED");assert(!halted,"SESSION_HALTED");
  const key=verifiedChat(identity),{cp}=await refresh(key,id);
  assert(cp.session.phase==="READY","INVALID_TRANSITION");
  // Local preview only. This does not count a turn, send, copy or reserve delivery.
  return {kind:"LOCAL_PREPARATION",...summary(cp)};
 }
 async function reserve(identity,id){
  assert(syntheticEvidence,"MODE_BLOCKED");assert(!halted,"SESSION_HALTED");
  const key=verifiedChat(identity);await refresh(key,id);
  const operation=makeId();assert(validToken(operation),"INVALID_SESSION");
  const next=await update(d=>{
   const cp=checked(d,key,id);assert(cp.session.phase==="READY","INVALID_TRANSITION");
   return replace(d,key,transition(cp,"AWAITING_EVIDENCE","NONE",operation));
  });
  return {chatKey:key,sessionId:id,operationId:next.data.checkpoints[key].session.pending};
 }
 async function complete(identity,evidence){
  assert(syntheticEvidence,"MODE_BLOCKED");assert(!halted,"SESSION_HALTED");
  const key=verifiedChat(identity);
  assert(evidence&&evidence.verified===true&&evidence.chatKey===key&&validToken(evidence.sessionId)&&validToken(evidence.operationId),"INVALID_EVIDENCE");
  const current=await store.read(),cp=checked(current.data,key,evidence.sessionId);
  assert(cp.session.phase==="AWAITING_EVIDENCE"&&cp.session.pending===evidence.operationId,"EVIDENCE_STALE");
  let sample;try{sample=clockSample(clock)}catch{sample=null}
  const next=await update(d=>{
   const active=checked(d,key,evidence.sessionId);
   assert(active.session.phase==="AWAITING_EVIDENCE"&&active.session.pending===evidence.operationId,"EVIDENCE_STALE");
   assert(active.count<active.settings.turnLimit,"INVALID_TRANSITION");
   const count=active.count+1;
   return replace(d,key,transition(active,count===active.settings.turnLimit?"COMPLETE":sample?"WAITING":"INTERVENTION_REQUIRED",count===active.settings.turnLimit||sample?"NONE":"CLOCK_CHANGED",null,count));
  });
  const saved=next.data.checkpoints[key];
  if(saved.session.phase==="WAITING")waits.set(key,{id:saved.session.id,sample});
  return summary(saved);
 }
 async function suspend(identity,id){
  const key=verifiedChat(identity);
  const next=await update(d=>{
   const cp=checked(d,key,id);
   if(!ACTIVE.has(cp.session.phase))return d;
   return replace(d,key,cp.session.phase==="AWAITING_EVIDENCE"?transition(cp,"INTERVENTION_REQUIRED","UNCERTAIN_OUTCOME"):transition(cp,"PAUSED","TAB_SUSPENDED"));
  });
  waits.delete(key);return summary(next.data.checkpoints[key]);
 }
 async function disrupt(identity,id,reason){
  assert(DISRUPTIONS.has(reason),"INVALID_TRANSITION");
  const key=verifiedChat(identity);
  const next=await update(d=>{
   const cp=checked(d,key,id);
   if(!ACTIVE.has(cp.session.phase))return d;
   return replace(d,key,transition(cp,"INTERVENTION_REQUIRED",cp.session.phase==="AWAITING_EVIDENCE"?"UNCERTAIN_OUTCOME":reason));
  });
  waits.delete(key);return summary(next.data.checkpoints[key]);
 }
 return {
  start:(identity,config)=>serial(()=>command(()=>start(identity,config))),
  pause:(identity,id)=>serial(()=>command(()=>change(identity,id,"pause"))),
  resume:(identity,id,confirmed)=>serial(()=>command(()=>change(identity,id,"resume",confirmed))),
  stop:(identity,id)=>serial(()=>command(()=>change(identity,id,"stop"))),
  dismissIntervention:(identity,id,confirmed)=>serial(()=>command(()=>change(identity,id,"dismiss",confirmed))),
  stopSelected:identities=>serial(()=>command(()=>stopMany(identities))),
  emergencyStop:()=>serial(()=>command(()=>stopMany())),
  prepare:(identity,id,confirmed)=>serial(()=>command(()=>prepare(identity,id,confirmed))),
  status:(identity,id)=>serial(()=>command(async()=>{const r=await refresh(verifiedChat(identity),id);return {...summary(r.cp),remainingMs:r.remainingMs,halted}})),
  list:()=>serial(()=>command(async()=>{const current=await store.read();const out=[];for(const [key,cp] of Object.entries(current.data.checkpoints)){if(cp.chatKey!==key){out.push({chatKey:key,phase:"INTERVENTION_REQUIRED",reason:"IDENTITY_CHANGED"});continue}if(cp.session){const r=cp.session.phase==="WAITING"?await refresh(key,cp.session.id):{cp,remainingMs:0};out.push({...summary(r.cp),remainingMs:r.remainingMs,halted})}else out.push(summary(cp))}return out})),
  suspend:(identity,id)=>serial(()=>command(()=>suspend(identity,id))),
  disrupt:(identity,id,reason)=>serial(()=>command(()=>disrupt(identity,id,reason))),
  // These are only enabled in offline fixtures. No runtime message invokes them.
  reserveFixture:(identity,id)=>serial(()=>command(()=>reserve(identity,id))),
  completeFixture:(identity,evidence)=>serial(()=>command(()=>complete(identity,evidence)))
 };
}
