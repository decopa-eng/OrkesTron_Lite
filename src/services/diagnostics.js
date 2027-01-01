const KEY="ol.diagnostics.v1";
export const MAX_EVENTS=100,MAX_BYTES=65536,MAX_AGE_MS=86400000;
const CODES=new Set(["SCHEDULER_UNAVAILABLE","STATE_UNAVAILABLE","SETTINGS_UNAVAILABLE","WRITE_UNVERIFIED","WRITE_CONFLICT","MIGRATION_BACKUP_CONFLICT","STORAGE_UNAVAILABLE","TAB_RESTORE_UNVERIFIED","TAB_PROTECTION_UNVERIFIED","POWER_RELEASE_UNVERIFIED","PROTECTION_STORAGE_ERROR","CONNECTION_LOST","IDENTITY_CHANGED","TAB_SUSPENDED","TAB_CLOSED","UNKNOWN_STATE","USAGE_LIMIT","UNCERTAIN_OUTCOME","CLOCK_CHANGED","READY","PAUSED","STOPPED","COMPLETE","INTERVENTION_REQUIRED"]);
const valid=e=>e&&Object.keys(e).length===2&&CODES.has(e.code)&&Number.isSafeInteger(e.at)&&e.at>=0;
const size=v=>new TextEncoder().encode(JSON.stringify(v)).length;
export function createDiagnostics({area,version,clock=()=>Date.now()}){
 let tail=Promise.resolve();
 const serial=fn=>{const r=tail.then(fn);tail=r.catch(()=>{});return r};
 async function load(){
  const raw=(await area.get(KEY))[KEY],now=clock();
  if(!Number.isSafeInteger(now)||now<0)throw Error("DIAGNOSTICS_UNAVAILABLE");
  const enabled=raw?.enabled===true;
  const events=Array.isArray(raw?.events)?raw.events.filter(e=>valid(e)&&e.at<=now&&now-e.at<MAX_AGE_MS).slice(-MAX_EVENTS):[];
  return {enabled,events};
 }
 async function save(v){while(v.events.length>MAX_EVENTS||size(v)>MAX_BYTES)v.events.shift();await area.set({[KEY]:v});return v}
 async function safe(fn){try{return await fn()}catch{return {enabled:false,events:[],unavailable:true}}}
 return {
  record:(code,{detail=false}={})=>serial(()=>safe(async()=>{
   if(!CODES.has(code))return;
   const v=await load();if(detail&&!v.enabled)return;
   const at=clock(),last=v.events.at(-1);
   if(last?.code===code&&at-last.at<60000)return;
   v.events.push({code,at});await save(v);
  })),
  status:()=>serial(()=>safe(async()=>{const v=await load();return {enabled:v.enabled,count:v.events.length}})),
  setEnabled:enabled=>serial(()=>safe(async()=>{if(typeof enabled!=="boolean")throw Error("INVALID_BOOLEAN");const v=await load();v.enabled=enabled;await save(v);return {enabled,count:v.events.length}})),
  clear:()=>serial(()=>safe(async()=>{const v=await load();await save({enabled:v.enabled,events:[]});return {enabled:v.enabled,count:0}})),
  export:()=>serial(()=>safe(async()=>{const v=await load();return {version,events:v.events.map(e=>({code:e.code,at:e.at}))}}))
 };
}
