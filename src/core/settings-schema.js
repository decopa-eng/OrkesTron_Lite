import {sessionRecord} from "./session-record.js";
import {transferRecord} from "./rollover-transfer.js";
import {defaultRollover,rolloverPolicy,firstSegment,segmentRecord} from "./rollover-policy.js";
import {MAX_PROMPT_LENGTH} from "../prompts/validation.js";
export const SCHEMA_VERSION = 3;
export const MAX_BACKUP_BYTES = 512 * 1024;
export const MAX_CHATS = 500;
const MAX_COMMANDS = 100;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const COMMAND = /^(OP-(0[1-9]|10)|custom-[0-9a-z-]{1,64})$/;
const CUSTOM = /^custom-[0-9a-z-]{1,64}$/;
export function fail(code) { throw new Error(code); }
function object(v) { return v !== null && typeof v === "object" && !Array.isArray(v) && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null); }
export function exact(v, keys) {
  if (!object(v) || Object.keys(v).length !== keys.length || keys.some(k => !Object.hasOwn(v,k))) fail("INVALID_RECORD");
  return v;
}
function bool(v) { if (typeof v !== "boolean") fail("INVALID_BOOLEAN"); return v; }
function choice(v, choices) { if (!choices.includes(v)) fail("INVALID_CHOICE"); return v; }
function integer(v, min, max = Number.MAX_SAFE_INTEGER) { if (!Number.isSafeInteger(v) || v < min || v > max) fail("INVALID_NUMBER"); return v; }
function string(v, max) { if (typeof v !== "string" || !v.trim() || v.length > max) fail("INVALID_TEXT"); return v; }
function commandId(v) { if (typeof v !== "string" || !COMMAND.test(v)) fail("INVALID_COMMAND"); return v; }
function chatKey(v) { if (typeof v !== "string" || !v.startsWith("chatgpt:") || !UUID.test(v.slice(8))) fail("INVALID_CHAT_ID"); return v; }
// Trusted adapter/fixture input only. No tab ID or UI message can confer verification.
export function verifiedChat(identity) {
  exact(identity, ["provider","conversationId","verified"]);
  if (identity.provider !== "chatgpt" || identity.verified !== true || typeof identity.conversationId !== "string" || !UUID.test(identity.conversationId)) fail("UNVERIFIED_CHAT");
  return chatKey("chatgpt:" + identity.conversationId);
}
export function defaultSettings() { return {turnLimit:20,delaySeconds:5,commandId:"OP-01",mode:"manual",sound:true,rollover:defaultRollover()}; }
export function settings(v) {
  exact(v, ["turnLimit","delaySeconds","commandId","mode","sound","rollover"]);
  return {turnLimit:integer(v.turnLimit,1),delaySeconds:integer(v.delaySeconds,3,300),commandId:commandId(v.commandId),mode:choice(v.mode,["manual","confirm","auto"]),sound:bool(v.sound),rollover:rolloverPolicy(v.rollover)};
}
export function preferences(v) {
  exact(v,["language","theme","fontScale","compact","visualNotifications","defaults"]);
  return {language:choice(v.language,["tr","en"]),theme:choice(v.theme,["system","light","dark"]),fontScale:choice(v.fontScale,[0.9,1,1.1,1.2,1.3,1.4,1.5]),compact:bool(v.compact),visualNotifications:bool(v.visualNotifications),defaults:settings(v.defaults)};
}
function dictionary(v, key, value, max) {
  if (!object(v) || Object.keys(v).length > max) fail("INVALID_COLLECTION");
  return Object.fromEntries(Object.entries(v).map(([k,x])=>[key(k),value(x,k)]));
}
function ids(v, max) {
  if (!Array.isArray(v) || v.length > max) fail("INVALID_COLLECTION");
  const r=Array.from(v,(id,i)=>{if(!Object.hasOwn(v,i))fail("INVALID_COLLECTION");return commandId(id)}); if(new Set(r).size!==r.length) fail("DUPLICATE_COMMAND"); return r;
}
function command(v,id) {
  exact(v,["name","text"]); if(!CUSTOM.test(id)) fail("INVALID_COMMAND");
  return {name:string(v.name,100),text:string(v.text,MAX_PROMPT_LENGTH)};
}
function chat(v) { exact(v,["settings","favorite"]);return {settings:settings(v.settings),favorite:bool(v.favorite)}; }
function checkpoint(v) {
  const extended=!!v&&Object.hasOwn(v,"session");
  exact(v,extended?["chatKey","count","settings","session","segment",...(Object.hasOwn(v,"transfer")?["transfer"]:[])]:["chatKey","count","settings"]);
  const cp={chatKey:chatKey(v.chatKey),count:integer(v.count,0),settings:settings(v.settings)};
  if(extended){cp.session=sessionRecord(v.session,cp.count,cp.settings.turnLimit);cp.segment=segmentRecord(v.segment,cp.count);if(Object.hasOwn(v,"transfer"))cp.transfer=transferRecord(v.transfer,cp);else if(["ROLLOVER_PENDING","ROLLOVER_UNCERTAIN"].includes(cp.session.reason))fail("INVALID_ROLLOVER");}
  return cp;
}
export function defaultData() {
  return {preferences:{language:"tr",theme:"system",fontScale:1,compact:false,visualNotifications:true,defaults:defaultSettings()},chats:{},commands:{},favoriteCommands:[],recentCommands:[],checkpoints:{}};
}
export function validateData(v) {
  exact(v,["preferences","chats","commands","favoriteCommands","recentCommands","checkpoints"]);
  const checkpoints=dictionary(v.checkpoints,chatKey,checkpoint,MAX_CHATS);
  const masterIds=Object.values(checkpoints).filter(cp=>cp.session).map(cp=>cp.session.id);
  if(new Set(masterIds).size!==masterIds.length)fail("SESSION_IDENTITY_CONFLICT");
  return {preferences:preferences(v.preferences),chats:dictionary(v.chats,chatKey,chat,MAX_CHATS),commands:dictionary(v.commands,k=>{if(!CUSTOM.test(k))fail("INVALID_COMMAND");return k},command,MAX_COMMANDS),favoriteCommands:ids(v.favoriteCommands,110),recentCommands:ids(v.recentCommands,20),checkpoints};
}
export function envelope(v) {
  exact(v,["schemaVersion","revision","data"]);
  if(v.schemaVersion!==SCHEMA_VERSION)fail("UNSUPPORTED_SCHEMA");
  return {schemaVersion:SCHEMA_VERSION,revision:integer(v.revision,0),data:validateData(v.data)};
}
// v1/v2 values are validated against their original shape before adding defaults.
export function upgradeLegacyData(data,version){
 exact(data,["preferences","chats","commands","favoriteCommands","recentCommands","checkpoints"]);
 const prefKeys=["language","theme","fontScale","visualNotifications","defaults",...(version===1?[]:["compact"])];
 exact(data.preferences,prefKeys);
 const oldSettings=v=>{exact(v,["turnLimit","delaySeconds","commandId","mode","sound"]);return settings({...v,rollover:defaultRollover()})};
 const chats=dictionary(data.chats,chatKey,v=>{exact(v,["settings","favorite"]);return {settings:oldSettings(v.settings),favorite:bool(v.favorite)}},MAX_CHATS);
 const checkpoints=dictionary(data.checkpoints,chatKey,v=>{
  const extended=!!v&&Object.hasOwn(v,"session");
  exact(v,extended?["chatKey","count","settings","session"]:["chatKey","count","settings"]);
  return checkpoint({...v,settings:oldSettings(v.settings),...(extended?{segment:firstSegment()}:{})});
 },MAX_CHATS);
 return validateData({...data,preferences:{...data.preferences,compact:version===1?false:data.preferences.compact,defaults:oldSettings(data.preferences.defaults)},chats,checkpoints});
}
export function migrate(v) {
  if(!object(v))fail("INVALID_RECORD");
  if(v.schemaVersion===SCHEMA_VERSION)return envelope(v);
  if(v.schemaVersion!==1&&v.schemaVersion!==2)fail("UNSUPPORTED_SCHEMA");
  exact(v,["schemaVersion","revision","data"]);
  return envelope({schemaVersion:SCHEMA_VERSION,revision:v.revision,data:upgradeLegacyData(v.data,v.schemaVersion)});
}
export function recovery(data,identity) {
  const key=verifiedChat(identity), cp=data.checkpoints[key];
  if(!cp)return {status:"NONE"};
  if(cp.chatKey!==key||cp.count>cp.settings.turnLimit)return {status:"INTERVENTION_REQUIRED"};
  if(cp.transfer?.pending||cp.session?.phase==="INTERVENTION_REQUIRED"||cp.session?.phase==="AWAITING_EVIDENCE")return {status:"INTERVENTION_REQUIRED"};
  if(cp.session?.phase==="STOPPED")return {status:"STOPPED",count:cp.count,settings:settings(cp.settings)};
  return {status:cp.count===cp.settings.turnLimit?"COMPLETE":"USER_RESUME_REQUIRED",count:cp.count,settings:settings(cp.settings)};
}
