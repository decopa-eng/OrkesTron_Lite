import {validatePrompt} from "../prompts/validation.js";
export const PHASES=Object.freeze(["READY","WAITING","AWAITING_EVIDENCE","PAUSED","STOPPED","COMPLETE","INTERVENTION_REQUIRED"]);
const REASONS=Object.freeze(["NONE","RESTART_REQUIRES_USER","UNCERTAIN_OUTCOME","STOPPED_UNCERTAIN","IDENTITY_CHANGED","TAB_CLOSED","CONNECTION_LOST","USAGE_LIMIT","UNKNOWN_STATE","CLOCK_CHANGED","STORAGE_UNAVAILABLE","TAB_SUSPENDED","ROLLOVER_PENDING","ROLLOVER_UNCERTAIN","CONVERSATION_LENGTH_LIMIT","UNKNOWN_LIMIT"]);
export function sessionError(code){throw Error(code)}
export function validToken(x){return typeof x==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(x)}
export function sessionRecord(v,count,limit){
 const keys=["id","text","phase","reason","pending"];
 if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length!==keys.length||!keys.every(k=>Object.hasOwn(v,k)))sessionError("INVALID_SESSION");
 if(!validToken(v.id)||!validatePrompt(v.text).ok||!PHASES.includes(v.phase)||!REASONS.includes(v.reason)||!(v.pending===null||validToken(v.pending)))sessionError("INVALID_SESSION");
 if(!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(limit)||limit<1)sessionError("INVALID_SESSION");
 if(count>limit||(count===limit)!==(v.phase==="COMPLETE")||(v.phase==="AWAITING_EVIDENCE")!==(v.pending!==null))sessionError("INVALID_SESSION");
 if(v.phase==="INTERVENTION_REQUIRED"&&v.reason==="NONE")sessionError("INVALID_SESSION");
 if(["READY","WAITING","AWAITING_EVIDENCE","STOPPED","COMPLETE"].includes(v.phase)&&v.reason!=="NONE")sessionError("INVALID_SESSION");
 return {id:v.id,text:v.text,phase:v.phase,reason:v.reason,pending:v.pending};
}
export function transition(cp,phase,reason="NONE",pending=null,count=cp.count){
 return {...cp,count,session:sessionRecord({...cp.session,phase,reason,pending},count,cp.settings.turnLimit)};
}
export function restartRecord(cp){
 if(!cp.session)return cp;
 if(cp.transfer?.pending)return transition(cp,"INTERVENTION_REQUIRED","ROLLOVER_UNCERTAIN");
 if(cp.session.phase==="AWAITING_EVIDENCE")return transition(cp,"INTERVENTION_REQUIRED","UNCERTAIN_OUTCOME");
 if(["READY","WAITING"].includes(cp.session.phase))return transition(cp,"PAUSED","RESTART_REQUIRES_USER");
 return cp;
}
export function stopRecord(cp){
 if(cp.transfer?.pending)return {...transition(cp,"STOPPED"),transfer:{...cp.transfer,pending:null}};
 if(!cp.session||["COMPLETE","STOPPED","INTERVENTION_REQUIRED"].includes(cp.session.phase))return cp;
 if(cp.session.phase==="AWAITING_EVIDENCE")return transition(cp,"INTERVENTION_REQUIRED","STOPPED_UNCERTAIN");
 return transition(cp,"STOPPED");
}
