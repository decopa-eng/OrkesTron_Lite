// One native alarm for pending local deadlines, never a dispatch authority.
export const ALARM_NAME="ol.local-deadline";
export function createLocalScheduler({sessions,alarms,clock=()=>Date.now(),report=async()=>{},recheck}){
 let tail=Promise.resolve(),scheduled=null,nativeScheduled=null,initialized=false;
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 // Native alarm times must be finite, non-negative, representable numbers.
 function deadline(delay){
  const now=clock();
  if(!Number.isFinite(delay)||delay<0||!Number.isFinite(now)||now<0)throw Error("SCHEDULER_UNAVAILABLE");
  const due=now+delay;
  if(!Number.isFinite(due)||due>Number.MAX_SAFE_INTEGER)throw Error("SCHEDULER_UNAVAILABLE");
  return due;
 }
 const validAlarm=a=>a?.name===ALARM_NAME&&Number.isFinite(a.scheduledTime)&&a.scheduledTime>=0&&a.scheduledTime<=Number.MAX_SAFE_INTEGER&&a.periodInMinutes==null;
 async function sync(){
  try{
   // Refresh durable deadlines first so a transition to READY cannot happen
   // after the coordinator's only check and then silently remove its wake.
   const remaining=await sessions.nextLocalDeadline();
   if(typeof alarms?.create!=="function"||typeof alarms?.clear!=="function"){
    // Unsupported native APIs must not retain a cached deadline or hide a
    // pending local wake failure. An unsupported idle state is not a fault.
    const pending=remaining!==null||scheduled!==null;
    scheduled=null;nativeScheduled=null;initialized=false;
    if(pending){
     try{await alarms?.clear?.(ALARM_NAME)}catch{}
     try{await report("SCHEDULER_UNAVAILABLE")}catch{}
    }
    return {status:"UNAVAILABLE",remaining};
   }
   const localDue=remaining===null?null:deadline(remaining);
   // A coordinator may still be waiting on its own, later local deadline.
   // This is a scheduling hint only; it never establishes a new lease.
   const checked=recheck?await recheck():null;
   const hint=checked?.remainingMs;
   const coordinatorDue=Number.isFinite(hint)&&hint>0?deadline(hint):null;
   const due=localDue===null?coordinatorDue:coordinatorDue===null?localDue:Math.min(localDue,coordinatorDue);
   if(due===null){
    if(!initialized||scheduled!==null)await alarms.clear(ALARM_NAME);
    initialized=true;scheduled=null;nativeScheduled=null;return {status:"IDLE"};
   }
   // Chrome/Edge may round or delay alarms. A wake merely checks the current state.
   const when=Math.max(deadline(1000),due);
   let needsAlarm=!initialized||scheduled===null||Math.abs(scheduled-when)>1000;
   // Browser alarms can disappear while the worker survives. Revalidate only
   // an existing due hint during normal sync; no polling or new authority.
   if(!needsAlarm&&typeof alarms.get==="function"){
    const actual=await alarms.get(ALARM_NAME);
    needsAlarm=!validAlarm(actual)||nativeScheduled===null||Math.abs(actual.scheduledTime-nativeScheduled)>1000;
   }
   if(needsAlarm){
    await alarms.create(ALARM_NAME,{when});
    // Retain the native timestamp separately: browsers may adjust the requested time.
    if(typeof alarms.get==="function"){
     const actual=await alarms.get(ALARM_NAME);
     if(!validAlarm(actual))throw Error("SCHEDULER_UNAVAILABLE");
     nativeScheduled=actual.scheduledTime;
    }else nativeScheduled=null;
    scheduled=when;
   }
   initialized=true;return {status:"SCHEDULED",when:scheduled};
  }catch{scheduled=null;nativeScheduled=null;initialized=false;try{await alarms?.clear?.(ALARM_NAME)}catch{}try{await report("SCHEDULER_UNAVAILABLE")}catch{}return {status:"UNAVAILABLE"}}
 }
 return {sync:()=>serial(sync),onAlarm:name=>serial(async()=>{
  if(name!==ALARM_NAME)return {status:"IGNORED"};
  scheduled=null;nativeScheduled=null;return sync();
 })};
}
