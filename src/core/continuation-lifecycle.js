// 5.3.0 behavior reference: generation -> stable completion -> delay -> ready.
// Pure scheduler guard: no provider access or dispatch. Callers must supply fresh UI observations.
export const STABLE_MS=1500;
export const MAX_SAMPLE_GAP_MS=5000;
export const MAX_SLOW_GAP_MS=75000;
export const RESPONSE_START_TIMEOUT_MS=60000;
export function initialLifecycle(){return {phase:"OBSERVE",last:null,stableSince:null,deadline:null,baseline:null,slow:false,reservedAt:null,sawGenerating:false}}
const valid=o=>o&&Number.isFinite(o.mono)&&o.mono>=0&&Number.isFinite(o.wall)&&typeof o.generating==="boolean"&&typeof o.ready==="boolean"&&typeof o.suspended==="boolean"&&["assistant","user","unknown"].includes(o.role)&&typeof o.turn==="string"&&o.turn.length<=256;
const reset=(o,baseline=null,slow=false)=>({...initialLifecycle(),last:o,baseline,slow});
const intervention=(o,baseline)=>({...reset(o,baseline),phase:"INTERVENTION"});
const eligible=(o,baseline)=>!o.suspended&&!o.generating&&o.ready&&o.role==="assistant"&&!!o.turn&&o.turn!==baseline;
export function observeLifecycle(state,o,delaySeconds){
 if(!valid(o)||!Number.isSafeInteger(delaySeconds)||delaySeconds<3||delaySeconds>300)throw Error("INVALID_OBSERVATION");
 o=Object.freeze({...o});
 if(state.phase==="INTERVENTION")return state;
 const last=state.last,monoGap=last?o.mono-last.mono:0,wallGap=last?o.wall-last.wall:0;
 const clockChanged=!!last&&(monoGap<0||wallGap<0||Math.abs(monoGap-wallGap)>2000);
 const longGap=!!last&&monoGap>MAX_SLOW_GAP_MS;
 const delayed=!!last&&monoGap>MAX_SAMPLE_GAP_MS;
 if(o.suspended||clockChanged||longGap){
  return state.phase==="IN_FLIGHT"?intervention(o,state.baseline):reset(o,state.baseline);
 }
 if(state.phase==="IN_FLIGHT"){
  // Seeing generation is not completion. Keep the reservation until a new assistant
  // turn is visible; never grant a second send against the previous turn.
  const sawGenerating=state.sawGenerating||o.generating;
  if(eligible(o,state.baseline))return {...reset(o,state.baseline,delayed),phase:"STABILIZING",stableSince:o.mono};
  if(!sawGenerating&&o.mono-state.reservedAt>=RESPONSE_START_TIMEOUT_MS)return intervention(o,state.baseline);
  return {...state,last:o,sawGenerating};
 }
 // A delayed first observation or expired ready grant never reuses the old deadline.
 // Slow cadence can progress using fresh, independently acquired, matching snapshots.
 if(delayed&&(!state.slow||state.phase==="READY"))return reset(o,state.baseline,true);
 const slow=state.slow||delayed;
 if(!eligible(o,state.baseline))return reset(o,state.baseline,slow);
 if(!last||last.turn!==o.turn||!eligible(last,state.baseline)||state.stableSince===null){
  return {...reset(o,state.baseline,slow),phase:"STABILIZING",stableSince:o.mono};
 }
 if(o.mono-state.stableSince<STABLE_MS)return {...state,last:o,slow};
 const deadline=state.deadline??o.mono+delaySeconds*1000;
 return {...state,last:o,slow,deadline,phase:o.mono>=deadline?"READY":"COUNTDOWN"};
}
// Reservation requires a new immediate observation. It is not a delivery or completion claim.
export function reserveLifecycle(state,observation,delaySeconds){
 if(state.phase!=="READY"||!valid(observation)||observation.mono-state.last.mono>MAX_SAMPLE_GAP_MS)throw Error("INVALID_TRANSITION");
 const current=observeLifecycle(state,observation,delaySeconds);
 if(current.phase!=="READY"||current.last.turn!==state.last.turn)throw Error("INVALID_TRANSITION");
 return {...current,phase:"IN_FLIGHT",baseline:current.last.turn,deadline:null,stableSince:null,reservedAt:current.last.mono,sawGenerating:false};
}
