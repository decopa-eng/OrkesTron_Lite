// Shared local proof chain. Only trusted, document-bound adapter evidence can establish these facts.
import {validToken} from "./session-record.js";
import {responseObservation} from "./response-monitor.js";
import {STABLE_MS,MAX_SAMPLE_GAP_MS,MAX_SLOW_GAP_MS,RESPONSE_START_TIMEOUT_MS} from "./continuation-lifecycle.js";
const fail=code=>{throw Error(code)};
const validKind=new Set(["DELIVERED","STARTED","COMPLETED"]);
export function evidenceExpired(state,now){
 const mono=now.mono-state.last.mono,wall=now.wall-state.last.wall;
 const limit=["RESERVED","DELIVERED"].includes(state.stage)?RESPONSE_START_TIMEOUT_MS:MAX_SLOW_GAP_MS;
 return !Number.isFinite(mono)||!Number.isFinite(wall)||mono<0||wall<0||Math.abs(mono-wall)>2000||mono>limit;
}
export function beginEvidence(binding,observation){
 const o=responseObservation(observation);
 if(!validToken(binding.sessionId)||!validToken(binding.operationId)||typeof binding.chatKey!=="string"||!o.turn)fail("INVALID_EVIDENCE");
 return {...binding,documentId:o.documentId,baseline:o.turn,last:o,stage:"RESERVED",deliveryId:null,responseId:null,stableSince:null};
}
export function advanceEvidence(state,event){
 const keys=["kind","chatKey","sessionId","operationId","deliveryId","observation"];
 if(!event||typeof event!=="object"||Object.keys(event).length!==keys.length||!keys.every(k=>Object.hasOwn(event,k))||!validKind.has(event.kind)||!validToken(event.deliveryId))fail("INVALID_EVIDENCE");
 for(const k of ["chatKey","sessionId","operationId"])if(event[k]!==state[k])fail("EVIDENCE_STALE");
 const o=responseObservation(event.observation),prev=state.last;
 if(o.sequence<=prev.sequence)fail("EVIDENCE_STALE");
 if(o.documentId!==state.documentId||o.suspended||o.connection!=="online"||o.limit||o.draft!=="empty"||evidenceExpired(state,o))fail("UNCERTAIN_OUTCOME");
 if(state.deliveryId!==null&&event.deliveryId!==state.deliveryId)fail("EVIDENCE_STALE");
 if(event.kind==="DELIVERED"){
  if(state.stage!=="RESERVED"||o.role!=="user"||!o.turn||o.turn===state.baseline||o.mono-prev.mono>RESPONSE_START_TIMEOUT_MS)fail("INVALID_EVIDENCE");
  return {...state,last:o,stage:"DELIVERED",deliveryId:event.deliveryId,deliveredTurn:o.turn};
 }
 if(event.kind==="STARTED"){
  if(state.stage!=="DELIVERED"||!o.generating||o.role!=="assistant"||!o.turn||[state.baseline,state.deliveredTurn].includes(o.turn)||o.mono-prev.mono>RESPONSE_START_TIMEOUT_MS)fail("INVALID_EVIDENCE");
  return {...state,last:o,stage:"STARTED",responseId:o.turn};
 }
 if(!["STARTED","STABILIZING"].includes(state.stage))fail("INVALID_EVIDENCE");
 if(o.role!=="assistant"||o.turn!==state.responseId)fail("UNCERTAIN_OUTCOME");
 if(o.generating||!o.ready)return {...state,last:o,stage:"STARTED",stableSince:null};
 // A delayed completion observation is fresh evidence, not proof of continuous stability.
 const since=o.mono-prev.mono>MAX_SAMPLE_GAP_MS?o.mono:state.stableSince??o.mono;
 return {...state,last:o,stableSince:since,stage:o.mono-since>=STABLE_MS?"COMPLETE":"STABILIZING"};
}
