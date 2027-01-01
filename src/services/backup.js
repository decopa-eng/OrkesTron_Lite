import {exact,fail,validateData,upgradeLegacyData,MAX_BACKUP_BYTES} from "../core/settings-schema.js";
export function encodeBackup(data) {
  const {checkpoints,...preferences}=validateData(data);
  const text=JSON.stringify({format:"orkestron-lite-settings",version:2,data:preferences});
  if(new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)fail("BACKUP_TOO_LARGE");
  return text;
}
export function decodeBackup(text) {
  if(typeof text!=="string"||text.length>MAX_BACKUP_BYTES||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)fail("BACKUP_TOO_LARGE");
  let raw;try{raw=JSON.parse(text)}catch{fail("INVALID_BACKUP")}
  exact(raw,["format","version","data"]);
  if(raw.format!=="orkestron-lite-settings"||![1,2].includes(raw.version))fail("UNSUPPORTED_BACKUP");
  exact(raw.data,["preferences","chats","commands","favoriteCommands","recentCommands"]);
  const data={...raw.data,checkpoints:{}};
  return raw.version===1?upgradeLegacyData(data,2):validateData(data);
}
export function describeBackup(current,incoming) {
  return {policy:"REPLACE_PREFERENCES_KEEP_CHECKPOINTS",currentChats:Object.keys(current.chats).length,incomingChats:Object.keys(incoming.chats).length,currentCommands:Object.keys(current.commands).length,incomingCommands:Object.keys(incoming.commands).length,overlappingChats:Object.keys(incoming.chats).filter(k=>Object.hasOwn(current.chats,k)).length,overlappingCommands:Object.keys(incoming.commands).filter(k=>Object.hasOwn(current.commands,k)).length};
}
