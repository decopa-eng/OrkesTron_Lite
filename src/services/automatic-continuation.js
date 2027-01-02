// Automatic continuation coordinator. Feature preference is separate from explicit leases.
// A wake only rechecks an explicitly armed, in-memory binding; it is not authorization.
import {clockSample,waitState} from "../core/session-clock.js";
import {MAX_SAMPLE_GAP_MS,MAX_SLOW_GAP_MS} from "../core/continuation-lifecycle.js";
const fail=code=>{throw Error(code)};
export function createAutomaticContinuation({sessions,live,enabled=false,clock={monotonic:()=>performance.now(),wall:()=>Date.now()},parallel=2,onChange=()=>{}}){
 if(!Number.isSafeInteger(parallel)||parallel<1||parallel>10)fail("INVALID_NUMBER");
 const entries=new Map(),jobs=new Set(),busyKeys=new Set(),retiring=new Set();let pumping=null;
 const allowed=()=>typeof enabled==="function"?enabled()===true:enabled===true;
 const guard=e=>{if(!allowed()||entries.get(e.key)!==e)fail("SESSION_HALTED")};
 const drop=e=>{if(entries.get(e.key)===e){entries.delete(e.key);live.invalidate(e.tabId,e.key,e.id)}};
 async function failClosed(e){
  if(entries.get(e.key)!==e)return; // A revoked ticket must not mutate a newer lease.
  retiring.add(e.key);drop(e);
  try{await sessions.disrupt(e.identity,e.id,"UNKNOWN_STATE")}catch{/* existing session storage latch/restart handles failure */}finally{retiring.delete(e.key)}
 }
 async function arm({identity,tabId,key,id,text,confirmed}){
  if(!allowed())fail("MODE_BLOCKED");
  if(confirmed!==true)fail("SESSION_CONFIRMATION_REQUIRED");
  if(entries.has(key)||busyKeys.has(key)||retiring.has(key)||entries.size>=10||key!=="chatgpt:"+identity?.conversationId)fail("INVALID_TRANSITION");
  const e={identity,tabId,key,id,text,binding:null,job:null};entries.set(key,e);busyKeys.add(key);
  try{
   const state=await sessions.status(identity,id);guard(e);
   if(state.halted||state.phase!=="READY"||state.settings.mode!=="auto"||state.settings.rollover.enabled||state.text!==text)fail("INVALID_TRANSITION");
   e.count=state.count;e.limit=state.turnLimit;e.delay=state.settings.delaySeconds;
   const initial=clockSample(clock);
   e.binding=await live.bindAutomatic(tabId,key,id,text,()=>guard(e));guard(e);
   const now=clockSample(clock),age=now.mono-initial.mono,wall=now.wall-initial.wall;
   if(age<0||age>MAX_SAMPLE_GAP_MS||wall<0||Math.abs(age-wall)>2000)fail("CLOCK_CHANGED");
   e.since=now;e.wait=0;
   return {status:"ARMED"};
  }catch(error){drop(e);throw error}finally{busyKeys.delete(key)}
 }
 function launch(e){
  busyKeys.add(e.key);
  const job=(async()=>{
   try{
    guard(e);const result=await live.sendAutomatic(e.binding,e.text,()=>guard(e));guard(e);
    if(!result||result.state.id!==e.id||result.state.count!==e.count+1||result.state.turnLimit!==e.limit)fail("UNCERTAIN_OUTCOME");
    e.count=result.state.count;
    if(result.state.phase==="COMPLETE"&&e.count===e.limit){drop(e);return}
    if(result.state.phase!=="WAITING"||e.count>=e.limit)fail("UNCERTAIN_OUTCOME");
    e.binding=result.binding;e.since=clockSample(clock);e.wait=e.delay;
    // Move the just-served target to the tail. No catch-up or multi-send per wake.
    entries.delete(e.key);entries.set(e.key,e);
   }catch{await failClosed(e)}
  })();
  e.job=job;jobs.add(job);
  void job.finally(()=>{jobs.delete(job);busyKeys.delete(e.key);if(e.job===job)e.job=null;try{onChange()}catch{}});
 }
 async function scan(){
  if(!allowed())return {started:0};
  let started=0,remainingMs=null;
  for(const e of [...entries.values()]){
   if(jobs.size>=parallel)break;
   if(e.job||!e.binding||entries.get(e.key)!==e)continue;
   try{
    const s=await sessions.status(e.identity,e.id);guard(e);
    if(s.halted||s.settings.mode!=="auto"||s.text!==e.text||s.count!==e.count||s.turnLimit!==e.limit||s.settings.delaySeconds!==e.delay||s.settings.rollover.enabled||!["WAITING","READY"].includes(s.phase)){drop(e);continue}
    const now=clockSample(clock),state=waitState(e.since,now,e.wait);
    const excess=now.mono-e.since.mono-e.wait*1000;
    if(state.status==="CLOCK_CHANGED"||excess>(e.wait?MAX_SLOW_GAP_MS:MAX_SAMPLE_GAP_MS)){await failClosed(e);continue}
    if(state.status==="WAITING"){
     remainingMs=remainingMs===null?state.remainingMs:Math.min(remainingMs,state.remainingMs);
     continue;
    }
    if(s.phase!=="READY")continue;
    launch(e);started++;
   }catch{await failClosed(e)}
  }
  return {started,remainingMs};
 }
 return {arm,pump:()=>{if(pumping)return pumping;pumping=scan().finally(()=>pumping=null);return pumping},
  cancel:(key,id)=>{for(const e of entries.values())if((key===undefined||e.key===key)&&(id===undefined||e.id===id))drop(e)},
  revoke:(tabId)=>Promise.all([...entries.values()].filter(e=>tabId===undefined||e.tabId===tabId).map(failClosed)),
  settled:()=>Promise.all([...jobs]),size:()=>entries.size};
}
