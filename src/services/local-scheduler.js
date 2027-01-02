// One native alarm for pending local deadlines, never a dispatch authority.
export const ALARM_NAME="ol.local-deadline";
export function createLocalScheduler({sessions,alarms,clock=()=>Date.now(),report=async()=>{},recheck}){
 let tail=Promise.resolve(),scheduled=null,initialized=false;
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 async function sync(){
  try{
   // Refresh durable deadlines first so a transition to READY cannot happen
   // after the coordinator's only check and then silently remove its wake.
   const remaining=await sessions.nextLocalDeadline();
   if(!alarms?.create||!alarms?.clear)return {status:"UNAVAILABLE",remaining};
   const localDue=remaining===null?null:clock()+remaining;
   // A coordinator may still be waiting on its own, later local deadline.
   // This is a scheduling hint only; it never establishes a new lease.
   const checked=recheck?await recheck():null;
   const hint=checked?.remainingMs;
   const coordinatorDue=Number.isFinite(hint)&&hint>0?clock()+hint:null;
   const due=localDue===null?coordinatorDue:coordinatorDue===null?localDue:Math.min(localDue,coordinatorDue);
   if(due===null){
    if(!initialized||scheduled!==null)await alarms.clear(ALARM_NAME);
    initialized=true;scheduled=null;return {status:"IDLE"};
   }
   // Chrome/Edge may round or delay alarms. A wake merely checks the current state.
   const when=Math.max(clock()+1000,due);
   if(!initialized||scheduled===null||Math.abs(scheduled-when)>1000){
    await alarms.create(ALARM_NAME,{when});scheduled=when;
   }
   initialized=true;return {status:"SCHEDULED",when:scheduled};
  }catch{scheduled=null;initialized=false;try{await alarms?.clear?.(ALARM_NAME)}catch{}try{await report("SCHEDULER_UNAVAILABLE")}catch{}return {status:"UNAVAILABLE"}}
 }
 return {sync:()=>serial(sync),onAlarm:name=>serial(async()=>{
  if(name!==ALARM_NAME)return {status:"IGNORED"};
  scheduled=null;return sync();
 })};
}
