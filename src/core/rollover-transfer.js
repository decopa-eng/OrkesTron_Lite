// Local transaction only. No provider call, chat creation, content reading or submission.
import {validToken,transition,sessionError} from "./session-record.js";
import {evaluateRollover} from "./rollover-policy.js";
export const MAX_CHAIN=500;
const KEY=/^chatgpt:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const scopeOk=s=>s==="normal"||typeof s==="string"&&/^g-p-[0-9a-zA-Z_-]{1,128}$/.test(s);
const keyOk=k=>typeof k==="string"&&KEY.test(k);
const check=(v,code="INVALID_ROLLOVER")=>{if(!v)sessionError(code)};
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const validKeys=v=>Array.isArray(v)&&v.length<=MAX_CHAIN&&Array.from(v).every((k,i)=>Object.hasOwn(v,i)&&keyOk(k))&&new Set(v).size===v.length;
export function transferRecord(v,cp){
 check(exact(v,["history","pending","scope"])&&scopeOk(v.scope)&&validKeys(v.history)&&!v.history.includes(cp.chatKey)&&v.history.length===cp.segment.index-1);
 const p=v.pending;
 if(p!==null){
  check(exact(p,["id","scope","excluded","count","index"])&&validToken(p.id)&&scopeOk(p.scope)&&p.scope===v.scope&&validKeys(p.excluded)&&p.excluded.includes(cp.chatKey)&&p.count===cp.count&&p.index===cp.segment.index);
  check(cp.settings.rollover.enabled&&cp.count<cp.settings.turnLimit&&((cp.session.phase==="PAUSED"&&cp.session.reason==="ROLLOVER_PENDING")||(cp.session.phase==="INTERVENTION_REQUIRED"&&cp.session.reason==="ROLLOVER_UNCERTAIN")));
 }
 check(p!==null||!["ROLLOVER_PENDING","ROLLOVER_UNCERTAIN"].includes(cp.session.reason));
 return {history:[...v.history],scope:v.scope,pending:p===null?null:{id:p.id,scope:p.scope,excluded:[...p.excluded],count:p.count,index:p.index}};
}
export function beginTransfer(cp,{id,scope,excluded,confirmed,safeState,limitKind="none",automatic=false}){
 check(confirmed===true&&safeState===true,"SESSION_CONFIRMATION_REQUIRED");
 check(validToken(id)&&scopeOk(scope)&&validKeys(excluded)&&excluded.includes(cp.chatKey));
 const lengthBlocked=cp.session.phase==="INTERVENTION_REQUIRED"&&cp.session.reason==="CONVERSATION_LENGTH_LIMIT";
 check((cp.session.phase==="READY"||lengthBlocked&&limitKind==="length")&&!cp.transfer?.pending,"INVALID_TRANSITION");
 check(cp.settings.rollover.enabled&&(!automatic||cp.settings.rollover.method==="auto"),"ROLLOVER_UNAVAILABLE");
 check(!cp.transfer||cp.transfer.scope===scope,"ROLLOVER_SCOPE_MISMATCH");
 const history=cp.transfer?.history??[];
 check(history.length===cp.segment.index-1&&history.length<MAX_CHAIN,"ROLLOVER_CAPACITY");
 const decision=evaluateRollover({policy:cp.settings.rollover,count:cp.count,goal:cp.settings.turnLimit,segment:cp.segment,phase:lengthBlocked?"READY":cp.session.phase,manual:!automatic,verified:true,permitted:true,connected:true,draft:"empty",limitKind});
 check(decision.status==="DUE","ROLLOVER_REQUIRED");
 const next=transition(cp,"PAUSED","ROLLOVER_PENDING");
 return {...next,transfer:transferRecord({history,scope,pending:{id,scope,excluded,count:cp.count,index:cp.segment.index}},next)};
}
export function commitTransfer(cp,{id,candidate,scope,confirmed,newChat,contextReady,safeState}){
 check(confirmed===true&&newChat===true&&contextReady===true&&safeState===true,"SESSION_CONFIRMATION_REQUIRED");
 const t=cp.transfer,p=t?.pending;
 check(p&&p.id===id,"ROLLOVER_STALE");
 check(cp.session.phase==="PAUSED"||cp.session.phase==="INTERVENTION_REQUIRED","INVALID_TRANSITION");
 check(scopeOk(scope)&&scope===p.scope,"ROLLOVER_SCOPE_MISMATCH");
 check(keyOk(candidate)&&candidate!==cp.chatKey&&!p.excluded.includes(candidate)&&!t.history.includes(candidate),"ROLLOVER_TARGET_CONFLICT");
 check(t.history.length<MAX_CHAIN,"ROLLOVER_CAPACITY");
 const next={...transition(cp,"PAUSED","RESTART_REQUIRES_USER"),chatKey:candidate,segment:{index:cp.segment.index+1,startCount:cp.count,activeMs:0}};
 return {...next,transfer:transferRecord({history:[...t.history,cp.chatKey],scope:t.scope,pending:null},next)};
}
