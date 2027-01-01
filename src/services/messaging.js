import { createState } from "../core/state.js";
export function parseRequest(message,sender,extensionId,allowedUrls){
  if(!sender||sender.id!==extensionId||!allowedUrls.includes(sender.url)||sender.tab!==undefined)return {ok:false,error:"UNAUTHORIZED"};
  if(!message||typeof message!=="object"||Array.isArray(message)||message.version!==1||message.type!=="ui.status"||Object.keys(message).length!==2)return {ok:false,error:"INVALID_REQUEST"};
  return {ok:true};
}
export function createHandler({storage,provider,extensionId,allowedUrls}){
  return async (message,sender)=>{
    const parsed=parseRequest(message,sender,extensionId,allowedUrls);
    if(!parsed.ok)return parsed;
    try{return {ok:true,data:{state:createState(await storage.read()),capabilities:provider()}}}
    catch{return {ok:false,error:"STATE_UNAVAILABLE"}}
  };
}
