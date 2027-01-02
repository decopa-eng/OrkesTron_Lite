// Browser metadata only. No page content, provider API, script injection or submission.
export const HOSTS=Object.freeze(["https://chatgpt.com/*","https://chat.openai.com/*"]);
const UUID="[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const NORMAL=new RegExp("^/c/("+UUID+")/?$");
const PROJECT=new RegExp("^/g/(g-p-[0-9a-zA-Z_-]{1,128})/c/("+UUID+")/?$");
const HOST=new Set(["chatgpt.com","chat.openai.com"]);
const fail=code=>{throw Error(code)};
const tabNumber=x=>Number.isSafeInteger(x)&&x>=0;
function parsedRoute(raw){
 if(typeof raw!=="string")return null;
 let url;try{url=new URL(raw)}catch{return null}
 if(url.protocol!=="https:"||!HOST.has(url.hostname)||url.port||url.username||url.password)return null;
 const normal=NORMAL.exec(url.pathname),project=PROJECT.exec(url.pathname);
 const id=normal?.[1]??project?.[2];
 if(!id)return null;
 return {identity:{provider:"chatgpt",conversationId:id,verified:true},scope:normal?"normal":project[1]};
}
export function parseConversation(raw){return parsedRoute(raw)?.identity??null}
function allowedUrl(raw){
 try{const u=new URL(raw);return u.protocol==="https:"&&HOST.has(u.hostname)&&!u.port&&!u.username&&!u.password}catch{return false}
}
export function tabMetadata(tab){
 if(!tab||!tabNumber(tab.id)||!tabNumber(tab.windowId)||tab.incognito===true||!allowedUrl(tab.url))return null;
 const route=parsedRoute(tab.url),parsed=route?.identity??null;
 const suspended=tab.discarded===true||tab.frozen===true;
 const navigating=Boolean(tab.pendingUrl&&tab.pendingUrl!==tab.url)||tab.status==="loading";
 const identity=suspended||navigating?null:parsed;
 // A URL hint identifies an unavailable view for reconciliation, never authorizes an action.
 return {tabId:tab.id,windowId:tab.windowId,title:typeof tab.title==="string"?tab.title:"",active:tab.active===true,chatKey:identity?"chatgpt:"+identity.conversationId:null,identity,origin:new URL(tab.url).origin,scope:identity?route.scope:null,status:suspended?"TAB_SUSPENDED":identity?"AVAILABLE":"UNKNOWN_STATE",hintKey:parsed?"chatgpt:"+parsed.conversationId:null,hintScope:route?.scope??null,reloading:!suspended&&tab.status==="loading"&&(!tab.pendingUrl||tab.pendingUrl===tab.url)};
}
export function createTabAdapter({tabs,windows,permissions}){
 async function requirePermission(){
  try{if(!await permissions.contains({origins:[...HOSTS]}))fail("PERMISSION_DENIED")}catch(e){if(e?.message==="PERMISSION_DENIED")throw e;fail("CONNECTION_LOST")}
 }
 async function discover(){
  await requirePermission();
  let raw;try{raw=await tabs.query({url:[...HOSTS]})}catch{fail("CONNECTION_LOST")}
  if(!Array.isArray(raw))fail("UNKNOWN_STATE");
  const rows=raw.map(tabMetadata).filter(Boolean).sort((a,b)=>a.tabId-b.tabId);
  return rows;
 }
 async function resolve(tabId,chatKey){
  if(!tabNumber(tabId)||typeof chatKey!=="string")fail("INVALID_TARGET");
  await requirePermission();
  let raw;try{raw=await tabs.get(tabId)}catch{fail("TAB_CLOSED")}
  const row=tabMetadata(raw);
  if(!row||row.tabId!==tabId)fail("IDENTITY_CHANGED");
  if(row.status==="TAB_SUSPENDED")fail("TAB_SUSPENDED");
  if(!row.identity)fail("UNKNOWN_STATE");
  if(row.chatKey!==chatKey)fail("IDENTITY_CHANGED");
  return row;
 }
 async function focus(tabId,chatKey,expected){
  const row=await resolve(tabId,chatKey);
  // Preserve the reviewed native binding across the service/adapter boundary.
  if(expected&&(row.tabId!==expected.tabId||row.chatKey!==expected.chatKey||row.scope!==expected.scope||row.origin!==expected.origin||row.windowId!==expected.windowId))fail("IDENTITY_CHANGED");
  const verify=async()=>{
   const current=await resolve(tabId,chatKey);
   if(current.scope!==row.scope||current.origin!==row.origin||current.windowId!==row.windowId)fail("IDENTITY_CHANGED");
   if(!current.active)fail("UNKNOWN_STATE");
   return current;
  };
  try{await tabs.update(row.tabId,{active:true})}catch{fail("CONNECTION_LOST")}
  // Do not focus the old window after a tab move, route change, or permission loss.
  await verify();
  try{await windows.update(row.windowId,{focused:true})}catch{fail("CONNECTION_LOST")}
  const current=await verify();
  return {status:"TAB_ACTIVATED",tabId:current.tabId,chatKey:current.chatKey};
 }
 return {discover,resolve,focus};
}
