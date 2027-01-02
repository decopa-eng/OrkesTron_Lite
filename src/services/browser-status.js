const KEY="ol.notification-state";
const ACTIVE=new Set(["READY","WAITING","AWAITING_EVIDENCE"]);
const tr=(lang,a,b)=>lang==="en"?b:a;
const cap=n=>n>99?"99+":String(n);
export function badgeState(sessions,language="tr",fault=false){
 // A failed authority-reducing write can leave durable phases unchanged.
 // Display the effective safety state, not a falsely active checkpoint.
 const blocked=s=>s.halted===true&&(ACTIVE.has(s.phase)||s.phase==="PAUSED");
 const counts={intervention:sessions.filter(s=>s.phase==="INTERVENTION_REQUIRED"||blocked(s)).length,active:sessions.filter(s=>ACTIVE.has(s.phase)&&!blocked(s)).length,paused:sessions.filter(s=>s.phase==="PAUSED"&&!blocked(s)).length};
 const title=tr(language,"OrkesTron Lite — Müdahale: ","OrkesTron Lite — Attention: ")+counts.intervention+tr(language," · Aktif: "," · Active: ")+counts.active+tr(language," · Duraklatıldı: "," · Paused: ")+counts.paused+(fault?tr(language," · Yerel hata"," · Local error"):"");
 if(fault||counts.intervention)return {text:"!",color:"#982e2e",title,counts};
 if(counts.active)return {text:cap(counts.active),color:"#176b91",title,counts};
 if(counts.paused)return {text:cap(counts.paused),color:"#8a6118",title,counts};
 return {text:"",color:"#176b91",title,counts};
}
// A successful IPC envelope can carry independent failed batch items.
export function operationOutcome(type,result,keys){
 if(!result.ok)return {clearFault:false,errors:[result.error]};
 if(type==="ui.targets.batchStart"){
  if(!Array.isArray(result.data)||!result.data.length)return {clearFault:false,errors:["STATE_UNAVAILABLE"]};
  const errors=[...new Set(result.data.filter(item=>item?.ok!==true).map(item=>typeof item?.error==="string"?item.error:"SETTINGS_UNAVAILABLE"))];
  if(errors.length)return {clearFault:false,errors};
 }
 if(type==="ui.targets.stopSelected"){
  if(!Array.isArray(keys)||!keys.length||!Array.isArray(result.data))return {clearFault:false,errors:["STATE_UNAVAILABLE"]};
  const states=new Map(result.data.filter(s=>s&&typeof s.chatKey==="string").map(s=>[s.chatKey,s]));
  const errors=[];
  for(const key of new Set(keys)){
   const state=states.get(key);
   if(!state||!["STOPPED","COMPLETE"].includes(state.phase))errors.push(typeof state?.reason==="string"&&state.reason!=="NONE"?state.reason:"SESSION_NOT_FOUND");
  }
  if(errors.length)return {clearFault:false,errors:[...new Set(errors)]};
 }
 return {clearFault:type!=="ui.status"&&!/\.(list|read|preview|defaults|export|status)$/.test(type),errors:[]};
}
export function terminalEvent(s){
 if(!s?.id)return null;
 if(s.phase==="COMPLETE")return {signature:s.id+":COMPLETE",kind:"COMPLETE"};
 if(s.phase==="INTERVENTION_REQUIRED")return {signature:s.id+":"+s.phase+":"+s.reason,kind:s.reason==="USAGE_LIMIT"?"USAGE_LIMIT":"INTERVENTION_REQUIRED"};
 return null;
}
const sameLedger=(a,b)=>Object.keys(a).length===2&&Object.hasOwn(a,"fault")&&Object.hasOwn(a,"seen")&&a.fault===b.fault&&Object.keys(a.seen).length===Object.keys(b.seen).length&&Object.keys(b.seen).every(k=>Object.hasOwn(a.seen,k)&&a.seen[k]===b.seen[k]);
const allowedFaults=new Set(["STATE_UNAVAILABLE","SETTINGS_UNAVAILABLE","WRITE_UNVERIFIED","WRITE_CONFLICT","MIGRATION_BACKUP_CONFLICT","STORAGE_UNAVAILABLE"]);
export function createBrowserStatus({action,notifications,area,store,sessions,iconUrl="src/ui/icon48.png"}){
 let tail=Promise.resolve(),lastBadge="",fault=null,loaded=false;
 const serial=fn=>{const r=tail.then(fn);tail=r.catch(()=>{});return r};
 async function badge(rows,lang){
  const s=badgeState(rows,lang,!!fault),fingerprint=JSON.stringify(s);
  if(lastBadge===fingerprint)return;
  try{await action.setBadgeBackgroundColor({color:s.color});await action.setBadgeText({text:s.text});await action.setTitle({title:s.title});lastBadge=fingerprint}catch{lastBadge=""}
 }
 async function readLedger(){
  const raw=(await area.get(KEY))[KEY];
  if(raw===undefined)return {seen:{},fault:null};
  if(!raw||typeof raw!=="object"||!raw.seen||typeof raw.seen!=="object"||Array.isArray(raw.seen))throw Error("INVALID_NOTIFICATION_STATE");
  return raw;
 }
 async function notify(kind,lang,sound){
  const message=kind==="COMPLETE"?tr(lang,"Yerel oturumun doğrulanmış hedefi tamamlandı.","The verified local session target is complete."):kind==="USAGE_LIMIT"?tr(lang,"Doğrulanmış kullanım sınırı. Oturum durdu.","Verified usage limit. Session stopped."):kind==="ERROR"?tr(lang,"Yerel işlem doğrulanamadı. Kontrol merkezini açın.","A local operation could not be verified. Open the dashboard."):tr(lang,"Yerel oturum müdahale gerektiriyor. Kontrol merkezini açın.","A local session requires attention. Open the dashboard.");
  try{if(await notifications.getPermissionLevel()!=="granted")return;await notifications.create({type:"basic",iconUrl,title:"OrkesTron Lite",message,silent:!sound})}catch{}
 }
 async function loadFault(){if(!loaded){try{const prior=await readLedger();fault=allowedFaults.has(prior.fault)?prior.fault:null;loaded=true}catch{}}}
 async function sync(){
  await loadFault();let prefs,rows=[];
  try{prefs=(await store.read()).data.preferences;rows=await sessions.list()}catch{fault="STORAGE_UNAVAILABLE";await badge(rows,"tr");return}
  const lang=prefs.language;await badge(rows,lang);
  try{
   const old=await readLedger(),seen={},events=[];
   for(const s of rows){
    const e=terminalEvent(s);
    if(!e)continue;
    seen[s.chatKey]=e.signature;
    if(old.seen[s.chatKey]!==e.signature)events.push({kind:e.kind,sound:s.settings?.sound??prefs.defaults.sound});
   }
   if(fault&&old.fault!==fault)events.push({kind:"ERROR",sound:prefs.defaults.sound});
   const next={seen,fault};
   // At-most-once attempt: write dedup state before invoking native notification.
   if(!sameLedger(old,next)){
    try{await area.set({[KEY]:next})}catch{/* A lost acknowledgement is resolved only by readback. */}
    const actual=await readLedger();
    if(!sameLedger(actual,next))return;
   }
   if(prefs.visualNotifications)for(const e of events)await notify(e.kind,lang,e.sound);
  }catch{/* Badge and durable local session state remain usable if notifications fail. */}
 }
 return {sync:()=>serial(sync),report:code=>serial(async()=>{await loadFault();if(allowedFaults.has(code)){fault=code;loaded=true;await sync()}}),clearFault:()=>serial(async()=>{await loadFault();if(fault){fault=null;loaded=true;await sync()}})};
}
