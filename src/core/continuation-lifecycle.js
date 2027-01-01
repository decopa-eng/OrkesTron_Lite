// 5.3.0 behavior reference: generation -> stable completion -> delay -> ready.
// No provider access or dispatch. Use fresh observations, never elapsed time alone.
export const STABLE_MS=1500;
export const MAX_SAMPLE_GAP_MS=5000;
export function initialLifecycle(){return {phase:"OBSERVE",last:null,stableSince:null,deadline:null,baseline:null}}
const valid=o=>o&&Number.isFinite(o.mono)&&o.mono>=0&&Number.isFinite(o.wall)&&typeof o.generating==="boolean"&&typeof o.ready==="boolean"&&typeof o.suspended==="boolean"&&["assistant","user","unknown"].includes(o.role)&&typeof o.turn==="string"&&o.turn.length<=256;
const reset=(o,baseline=null)=>({phase:"OBSERVE",last:o,stableSince:null,deadline:null,baseline});
export function observeLifecycle(state,o,delaySeconds){
 if(!valid(o)||!Number.isSafeInteger(delaySeconds)||delaySeconds<3||delaySeconds>300)throw Error("INVALID_OBSERVATION");
 if(state.phase==="INTERVENTION")return state;
 const last=state.last,monoGap=last?o.mono-last.mono:0,wallGap=last?o.wall-last.wall:0;
 const discontinuity=!!last&&(monoGap<0||wallGap<0||Math.abs(monoGap-wallGap)>2000||monoGap>MAX_SAMPLE_GAP_MS);
 // No catch-up, no use of an expired countdown or a stale send grant.
 if(o.suspended||discontinuity){
  if(state.phase==="IN_FLIGHT")return {...reset(o,state.baseline),phase:"INTERVENTION"};
  return reset(o,state.baseline);
 }
 if(state.phase==="IN_FLIGHT"){
  if(o.generating||o.role==="assistant"&&o.turn&&o.turn!==state.baseline)return {...reset(o,state.baseline),phase:"OBSERVE"};
  return {...state,last:o};
 }
 if(o.generating||!o.ready||o.role!=="assistant"||!o.turn)return reset(o,state.baseline);
 if(state.baseline&&o.turn===state.baseline)return reset(o,state.baseline);
 if(!last||last.turn!==o.turn||last.generating||!last.ready||state.stableSince===null){
  return {...reset(o,state.baseline),phase:"STABILIZING",stableSince:o.mono};
 }
 if(o.mono-state.stableSince<STABLE_MS)return {...state,last:o};
 const deadline=state.deadline??o.mono+delaySeconds*1000;
 return {...state,last:o,deadline,phase:o.mono>=deadline?"READY":"COUNTDOWN"};
}
export function reserveLifecycle(state){
 if(state.phase!=="READY"||!state.last?.turn)throw Error("INVALID_TRANSITION");
 return {...state,phase:"IN_FLIGHT",baseline:state.last.turn,deadline:null,stableSince:null};
}
