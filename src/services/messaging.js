import { createState } from "../core/state.js";
export function parseRequest(message,sender,extensionId,allowedUrls){
  if(!sender||sender.id!==extensionId||!allowedUrls.includes(sender.url)||sender.tab!==undefined)return {ok:false,error:"UNAUTHORIZED"};
  if(!message||typeof message!=="object"||Array.isArray(message)||message.version!==1)return {ok:false,error:"INVALID_REQUEST"};
  const keys=Object.keys(message);
  const allowed={"ui.status":[],"ui.settings.read":[],"ui.settings.save":["preferences"],"ui.backup.export":[],"ui.backup.preview":["text"],"ui.backup.apply":["token","confirmed"]};
  const extra=Object.hasOwn(allowed,message.type)?allowed[message.type]:null;
  if(!extra||keys.length!==2+extra.length||!["version","type",...extra].every(k=>Object.hasOwn(message,k)))return {ok:false,error:"INVALID_REQUEST"};
  return {ok:true};
}
export function createHandler({storage,provider,extensionId,allowedUrls,settingsStore}){
  return async (message,sender)=>{
    const parsed=parseRequest(message,sender,extensionId,allowedUrls);
    if(!parsed.ok)return parsed;
    try{
      if(message.type==="ui.status")return {ok:true,data:{state:createState(await storage.read()),capabilities:provider()}};
      if(!settingsStore)return {ok:false,error:"SETTINGS_UNAVAILABLE"};
      switch(message.type){
        case "ui.settings.read": return {ok:true,data:(await settingsStore.read()).data.preferences};
        case "ui.settings.save": return {ok:true,data:(await settingsStore.savePreferences(message.preferences)).data.preferences};
        case "ui.backup.export": return {ok:true,data:await settingsStore.exportBackup()};
        case "ui.backup.preview": return {ok:true,data:await settingsStore.prepareImport(message.text)};
        case "ui.backup.apply": return {ok:true,data:{revision:(await settingsStore.applyImport(message.token,message.confirmed)).revision}};
      }
    }catch(error){
      const safe=new Set(["INVALID_RECORD","INVALID_BOOLEAN","INVALID_CHOICE","INVALID_NUMBER","INVALID_TEXT","INVALID_COMMAND","INVALID_CHAT_ID","INVALID_COLLECTION","DUPLICATE_COMMAND","UNSUPPORTED_SCHEMA","BACKUP_TOO_LARGE","INVALID_BACKUP","UNSUPPORTED_BACKUP","SETTINGS_TOO_LARGE","IMPORT_CONFIRMATION_REQUIRED","IMPORT_STALE","WRITE_UNVERIFIED","WRITE_CONFLICT","MIGRATION_BACKUP_CONFLICT"]);
      return {ok:false,error:message.type==="ui.status"?"STATE_UNAVAILABLE":safe.has(error?.message)?error.message:"SETTINGS_UNAVAILABLE"};
    }
  };
}
