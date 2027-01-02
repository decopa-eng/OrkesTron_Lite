const KEY="ol.diagnostics.v1";
export const MAX_EVENTS=100,MAX_BYTES=65536,MAX_AGE_MS=86400000;
const CODES=new Set(["SCHEDULER_UNAVAILABLE","STATE_UNAVAILABLE","SETTINGS_UNAVAILABLE","WRITE_UNVERIFIED","WRITE_CONFLICT","MIGRATION_BACKUP_CONFLICT","STORAGE_UNAVAILABLE","TAB_RESTORE_UNVERIFIED","TAB_PROTECTION_UNVERIFIED","POWER_RELEASE_UNVERIFIED","PROTECTION_STORAGE_ERROR","CONNECTION_LOST","IDENTITY_CHANGED","TAB_SUSPENDED","TAB_CLOSED","UNKNOWN_STATE","USAGE_LIMIT","CONVERSATION_LENGTH_LIMIT","UNKNOWN_LIMIT","ROLLOVER_UNCERTAIN","ROLLOVER_CAPACITY","SETTINGS_TOO_LARGE","UNCERTAIN_OUTCOME","CLOCK_CHANGED","READY","PAUSED","STOPPED","COMPLETE","INTERVENTION_REQUIRED"]);
const valid=e=>e&&Object.keys(e).length===2&&CODES.has(e.code)&&Number.isSafeInteger(e.at)&&e.at>=0;
const validEnvelope=v=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===2&&Object.hasOwn(v,"enabled")&&typeof v.enabled==="boolean"&&Object.hasOwn(v,"events")&&Array.isArray(v.events);
const size=v=>new TextEncoder().encode(JSON.stringify(v)).length;
export function createDiagnostics({area,version,clock=()=>Date.now()}){
 // Local privacy fence: an unverified preference change cannot enable detail.
 let tail=Promise.resolve(),detailBlocked=false,preferenceEpoch=0;
 const serial=fn=>{const r=tail.then(fn);tail=r.catch(()=>{});return r};
 async function load(){
  const raw=(await area.get(KEY))[KEY],now=clock();
  if(!Number.isSafeInteger(now)||now<0)throw Error("DIAGNOSTICS_UNAVAILABLE");
  const enabled=validEnvelope(raw)&&raw.enabled===true&&!detailBlocked;
  const events=Array.isArray(raw?.events)?raw.events.slice(-MAX_EVENTS).filter(e=>valid(e)&&e.at<=now&&now-e.at<MAX_AGE_MS).map(e=>({code:e.code,at:e.at})):[];
  const v={enabled,events};if(raw!==undefined&&JSON.stringify(raw)!==JSON.stringify(v))await save(v);
  return {v,now};
 }
 async function save(v){
  while(v.events.length>MAX_EVENTS||size(v)>MAX_BYTES)v.events.shift();
  // Never report a privacy preference or deletion as applied without readback.
  let failure;try{await area.set({[KEY]:v})}catch(e){failure=e}
  const actual=(await area.get(KEY))[KEY];
  if(!validEnvelope(actual)||actual.enabled!==v.enabled||actual.events.length!==v.events.length||
   !v.events.every((e,i)=>valid(actual.events[i])&&actual.events[i].code===e.code&&actual.events[i].at===e.at))throw failure??Error("DIAGNOSTICS_UNAVAILABLE");
  return v;
 }
 async function append(codes){if(!codes.length)return;const {v,now:at}=await load(),before=v.events.length;for(const [code,detail] of codes){if(!CODES.has(code)||detail&&(!v.enabled||detailBlocked)||v.events.some(e=>e.code===code&&at-e.at<60000))continue;v.events.push({code,at})}if(v.events.length!==before)await save(v)}
 async function safe(fn){try{return await fn()}catch{return {enabled:false,events:[],unavailable:true}}}
 return {
  record:(code,{detail=false}={})=>serial(()=>safe(async()=>{
   if(!CODES.has(code))return;
   await append([[code,detail]]);
  })),
  transitions:(previous,current)=>serial(()=>safe(async()=>{
   const codes=[],before=previous?.data?.checkpoints??{},after=current?.data?.checkpoints??{};
   for(const [key,cp] of Object.entries(after).slice(0,500)){
    const old=before[key]?.session,s=cp?.session;if(!s||old?.id===s.id&&old?.phase===s.phase&&old?.reason===s.reason)continue;
    if(s.reason!=="NONE"&&CODES.has(s.reason))codes.push([s.reason,false]);
    if(CODES.has(s.phase))codes.push([s.phase,true]);
   }
   await append(codes);
  })),
  status:()=>serial(()=>safe(async()=>{const {v}=await load();return {enabled:v.enabled,count:v.events.length}})),
  setEnabled:enabled=>{
   if(typeof enabled!=="boolean")return serial(()=>safe(async()=>{throw Error("INVALID_BOOLEAN")}));
   const epoch=++preferenceEpoch;detailBlocked=true;
   return serial(()=>safe(async()=>{
    const {v}=await load();v.enabled=enabled&&epoch===preferenceEpoch;
    await save(v);
    if(epoch===preferenceEpoch&&v.enabled)detailBlocked=false;
    return {enabled:v.enabled&&!detailBlocked,count:v.events.length};
   }));
  },
  clear:()=>serial(()=>safe(async()=>{const {v}=await load();await save({enabled:v.enabled,events:[]});return {enabled:v.enabled,count:0}})),
  export:()=>serial(()=>safe(async()=>{const {v}=await load();return {version,events:v.events.map(e=>({code:e.code,at:e.at}))}}))
 };
}
