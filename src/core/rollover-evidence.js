// Local handoff metadata contract. No provider calls, creation or content extraction.
import {responseObservation,limitKind} from "./response-monitor.js";
import {STABLE_MS,MAX_SAMPLE_GAP_MS} from "./continuation-lifecycle.js";
import {validToken} from "./session-record.js";
const fail=code=>{throw Error(code)};
export function handoffSample(previous,current,now,{allowLength=false}={}){
 const a=responseObservation(previous),b=responseObservation(current);
 const kind=limitKind(b),gap=b.mono-a.mono,wall=b.wall-a.wall,age=now.mono-b.mono,wallAge=now.wall-b.wall;
 const safe=o=>!o.generating&&!o.suspended&&o.role==="assistant"&&!!o.turn&&o.draft==="empty"&&o.connection==="online"&&(o.ready||allowLength&&limitKind(o)==="length");
 if(!safe(a)||!safe(b)||kind!==limitKind(a)||!(kind==="none"||allowLength&&kind==="length")||
  b.sequence<=a.sequence||a.documentId!==b.documentId||a.turn!==b.turn||gap<STABLE_MS||gap>MAX_SAMPLE_GAP_MS||wall<0||Math.abs(gap-wall)>2000||
  !Number.isFinite(age)||!Number.isFinite(wallAge)||age<0||age>MAX_SAMPLE_GAP_MS||wallAge<0||Math.abs(age-wallAge)>2000)fail("INVALID_EVIDENCE");
 return {documentId:b.documentId,turn:b.turn,limitKind:kind};
}
export function handoffReceipt(receipt,expected,candidate){
 const keys=["sourceKey","masterId","operationId","scope","candidateKey","sourceDocumentId","candidateDocumentId","contextKind"];
 if(!receipt||Object.keys(receipt).length!==keys.length||!keys.every(k=>Object.hasOwn(receipt,k)))fail("INVALID_EVIDENCE");
 for(const k of ["sourceKey","masterId","operationId","scope","sourceDocumentId"])if(receipt[k]!==expected[k])fail("EVIDENCE_STALE");
 if(receipt.candidateKey!==candidate.key||receipt.candidateDocumentId!==candidate.documentId||
  !validToken(candidate.documentId)||receipt.sourceDocumentId===candidate.documentId||
  !["provider-handoff","user-reference"].includes(receipt.contextKind))fail("INVALID_EVIDENCE");
 // Shape alone is not proof of a real provider or context transfer.
 return true;
}
