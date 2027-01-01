// One native alarm for pending local deadlines, never a dispatch authority.
export const ALARM_NAME="ol.local-deadline";
export function createLocalScheduler({sessions,alarms,clock=()=>Date.now(),report=async()=>{},recheck}){
 let tail=Promise.resolve(),scheduled=null,initialized=false;
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 async function sync(){
  try{
   // Optional locally gated coordinator: only checks pre-existing explicit leases.
   // Production does not supply this callback until the live acceptance gate.
   if(alarms?.create&&alarms?.clear&&recheck)await recheck();
   const remaining=await sessions.nextLocalDeadline();
   if(!alarms?.create||!alarms?.clear)return {status:"UNAVAILABLE",remaining};
   if(remaining===null){
    if(!initialized||scheduled!==null)await alarms.clear(ALARM_NAME);
    initialized=true;scheduled=null;return {status:"IDLE"};
   }
   // Chrome/Edge may round or delay alarms. A wake merely checks the current state.
   const when=clock()+Math.max(1000,remaining);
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
