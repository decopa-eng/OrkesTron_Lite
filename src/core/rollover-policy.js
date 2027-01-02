// Pure policy only. A due decision is never creation, send, or resume authority.
const KEYS=["enabled","length","turns","turnInterval","time","seconds","method"];
const fail=code=>{throw Error(code)};
const plain=v=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
const positive=n=>Number.isSafeInteger(n)&&n>0;
const nonnegative=n=>Number.isSafeInteger(n)&&n>=0;
export const MAX_ACTIVE_SECONDS=Math.floor(Number.MAX_SAFE_INTEGER/1000);
export function defaultRollover(){return {enabled:false,length:true,turns:false,turnInterval:10,time:false,seconds:21600,method:"confirm"}}
export function rolloverPolicy(v){
 if(!plain(v)||Object.keys(v).length!==KEYS.length||!KEYS.every(k=>Object.hasOwn(v,k)))fail("INVALID_RECORD");
 if(!["enabled","length","turns","time"].every(k=>typeof v[k]==="boolean"))fail("INVALID_BOOLEAN");
 if(!positive(v.turnInterval)||!positive(v.seconds)||v.seconds>MAX_ACTIVE_SECONDS)fail("INVALID_NUMBER");
 if(!["confirm","auto"].includes(v.method))fail("INVALID_CHOICE");
 return Object.fromEntries(KEYS.map(k=>[k,v[k]]));
}
export function firstSegment(){return {index:1,startCount:0,activeMs:0}}
export function segmentRecord(v,count){
 const keys=["index","startCount","activeMs"];
 if(!plain(v)||Object.keys(v).length!==keys.length||!keys.every(k=>Object.hasOwn(v,k))||!positive(v.index)||!nonnegative(v.startCount)||!nonnegative(v.activeMs)||!nonnegative(count)||v.startCount>count||v.index===1&&v.startCount!==0)fail("INVALID_SESSION");
 return {index:v.index,startCount:v.startCount,activeMs:v.activeMs};
}
export function rolloverEstimate(goal,interval){
 if(!positive(goal)||!positive(interval))fail("INVALID_NUMBER");
 const n=BigInt(goal),step=BigInt(interval),chats=(n-1n)/step+1n;
 return {chats:Number(chats),rollovers:Number(chats-1n),lastTurns:Number(n-(chats-1n)*step)};
}
// Count only consecutive, verified active samples. No catch-up through sleep,
// pauses, clock jumps or long observation gaps. Persist only via the session writer.
export function activeElapsed(segment,previous,current,{maxGapMs=5000}={}){
 const s=segmentRecord(segment,Number.MAX_SAFE_INTEGER);
 if(!positive(maxGapMs)||maxGapMs>5000)fail("INVALID_NUMBER");
 const valid=o=>o&&Number.isFinite(o.mono)&&o.mono>=0&&Number.isFinite(o.wall)&&o.active===true&&o.verified===true&&typeof o.binding==="string"&&o.binding.length>0;
 if(!valid(previous)||!valid(current)||previous.binding!==current.binding)return s;
 const mono=current.mono-previous.mono,wall=current.wall-previous.wall;
 if(mono<0||wall<0||mono>maxGapMs||Math.abs(mono-wall)>2000)return s;
 const delta=Math.floor(mono);
 return {...s,activeMs:s.activeMs+Math.min(delta,Number.MAX_SAFE_INTEGER-s.activeMs)};
}
export function evaluateRollover({policy,count,goal,segment,phase,limitKind="none",generating=false,manual=false,halted=false,verified=false,draft="unknown",connected=false,permitted=false}){
 const p=rolloverPolicy(policy),s=segmentRecord(segment,count);
 if(!positive(goal)||count>goal||!["READY","WAITING","AWAITING_EVIDENCE","PAUSED","STOPPED","COMPLETE","INTERVENTION_REQUIRED"].includes(phase)||!["none","length","quota","unknown"].includes(limitKind)||!["empty","occupied","unknown"].includes(draft)||![generating,manual,halted,verified,connected,permitted].every(v=>typeof v==="boolean"))fail("INVALID_OBSERVATION");
 const result=(status,reasons=[])=>({status,reasons,segmentTurns:count-s.startCount,remaining:goal-count});
 if(halted||["PAUSED","STOPPED","INTERVENTION_REQUIRED"].includes(phase))return result("STOP");
 if(limitKind==="quota")return result("STOP",["USAGE_LIMIT"]);
 if(limitKind==="unknown")return result("INTERVENTION",["UNKNOWN_LIMIT"]);
 if(!verified||!permitted||!connected)return result("WAIT",["UNVERIFIED_STATE"]);
 if(phase==="AWAITING_EVIDENCE")return result("WAIT",["PENDING_EVIDENCE"]);
 if(count===goal)return result("COMPLETE");
 if(phase==="COMPLETE")return result("INTERVENTION",["INVALID_STATE"]);
 if(!p.enabled)return limitKind==="length"?result("INTERVENTION",["LENGTH"]):result("DISABLED");
 if(generating||draft!=="empty")return result("WAIT",["BUSY_OR_DRAFT"]);
 const reasons=[];
 if(limitKind==="length"&&p.length)reasons.push("LENGTH");
 if(p.turns&&count-s.startCount>=p.turnInterval)reasons.push("TURNS");
 if(p.time&&s.activeMs>=p.seconds*1000)reasons.push("TIME");
 if(manual)reasons.push("MANUAL");
 if(!reasons.length)return result(limitKind==="length"?"INTERVENTION":"NOT_DUE",limitKind==="length"?["LENGTH"]:[]);
 // First early-limit transfer can be considered. A subsequent automatic
 // zero-progress segment cannot create another chat, even after elapsed time.
 if(s.index>1&&count===s.startCount&&!manual)return result("INTERVENTION",["NO_PROGRESS"]);
 return result("DUE",reasons);
}
