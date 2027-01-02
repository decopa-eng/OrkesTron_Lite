// Pure metadata contract. No browser DOM, message text, network or provider authority.
import {initialLifecycle,observeLifecycle,reserveLifecycle} from "./continuation-lifecycle.js";
import {validToken} from "./session-record.js";
const FIELDS=["sequence","mono","wall","generating","ready","suspended","role","turn","draft","connection","limit","documentId"];
// An untyped positive signal establishes a limit, not its cause.
export const limitKind=o=>Object.hasOwn(o,"limitKind")?o.limitKind:o.limit?"unknown":"none";
const fail=code=>{throw Error(code)};
export function responseObservation(v){
 if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length!==FIELDS.length+(Object.hasOwn(v,"limitKind")?1:0)||!FIELDS.every(k=>Object.hasOwn(v,k)))fail("INVALID_OBSERVATION");
 if(!Number.isSafeInteger(v.sequence)||v.sequence<1||!Number.isFinite(v.mono)||v.mono<0||!Number.isFinite(v.wall)||
 !["generating","ready","suspended","limit"].every(k=>typeof v[k]==="boolean")||!["assistant","user","unknown"].includes(v.role)||
 !(v.turn===""||validToken(v.turn))||!validToken(v.documentId)||!["empty","occupied","unknown"].includes(v.draft)||!["online","offline","unknown"].includes(v.connection))fail("INVALID_OBSERVATION");
 if(!["none","length","quota","unknown"].includes(limitKind(v))||v.limit!==(limitKind(v)!=="none"))fail("INVALID_OBSERVATION");
 return Object.freeze({...v});
}
export const initialMonitor=()=>({lifecycle:initialLifecycle(),observation:null,documentId:null,blocked:null});
const project=o=>({mono:o.mono,wall:o.wall,generating:o.generating,ready:o.ready&&o.draft==="empty"&&o.connection==="online"&&!o.limit,suspended:o.suspended,role:o.role,turn:o.turn});
export function monitorResponse(state,raw,delay){
 const o=responseObservation(raw);
 if(state.observation&&o.sequence<=state.observation.sequence)fail("OBSERVATION_STALE");
 if(state.blocked)return state;
 const kind=limitKind(o);
 const reason=kind==="quota"?"USAGE_LIMIT":kind==="unknown"?"UNKNOWN_LIMIT":state.documentId&&state.documentId!==o.documentId?"IDENTITY_CHANGED":kind==="length"?"CONVERSATION_LENGTH_LIMIT":null;
 if(reason)return {...state,lifecycle:initialLifecycle(),observation:o,blocked:reason};
 return {lifecycle:observeLifecycle(state.lifecycle,project(o),delay),observation:o,documentId:o.documentId,blocked:null};
}
export function reserveResponse(state,raw,delay){
 const o=responseObservation(raw);
 if(state.blocked||!state.observation||o.sequence<=state.observation.sequence||o.documentId!==state.documentId||o.limit||o.connection!=="online"||o.draft!=="empty")fail("INVALID_TRANSITION");
 const lifecycle=reserveLifecycle(state.lifecycle,project(o),delay);
 return {...state,lifecycle,observation:o};
}
