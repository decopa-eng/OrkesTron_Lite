import {catalog,DEFAULT_COMMAND_ID,CLOSING_COMMAND} from "./catalog.js";
import {validatePrompt} from "./validation.js";
export function failCommand(code){throw Error(code)}
export function findCommand(data,id,language){
 const builtins=catalog(language);
 if(typeof id!=="string")failCommand("INVALID_COMMAND");
 const builtin=builtins.find(c=>c.id===id);
 if(builtin)return builtin;
 if(Object.hasOwn(data.commands,id))return {id,...data.commands[id],kind:"custom"};
 return null;
}
export function previewCommand(data,id,language,variant="continue"){
 const command=findCommand(data,id,language);
 if(variant!=="continue"&&variant!=="closing")failCommand("INVALID_CHOICE");
 if(!command)return {status:"MISSING_COMMAND",requestedId:id,suggestedId:DEFAULT_COMMAND_ID};
 const text=variant==="closing"?CLOSING_COMMAND[language]:command.text;
 const result=validatePrompt(text);if(!result.ok)failCommand(result.error);
 return {status:"READY",id:command.id,kind:command.kind,name:command.name,language,variant,text};
}
export function listCommands(data,language){
 const items=[...catalog(language),...Object.entries(data.commands).map(([id,c])=>({id,...c,kind:"custom"}))];
 const exists=id=>items.some(c=>c.id===id);
 return {items,favorites:data.favoriteCommands.filter(exists),recent:data.recentCommands.filter(exists),defaultId:data.preferences.defaults.commandId,missingDefault:!exists(data.preferences.defaults.commandId)};
}
export function commandRecord(name,text){
 if(typeof name!=="string"||!name.trim()||name.length>100)failCommand("INVALID_TEXT");
 const result=validatePrompt(text);if(!result.ok)failCommand(result.error);
 return {name,text};
}
