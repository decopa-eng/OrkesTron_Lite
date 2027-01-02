import {listCommands,findCommand,previewCommand,commandRecord,failCommand} from "../prompts/library.js";
import {DEFAULT_COMMAND_ID} from "../prompts/catalog.js";
import {verifiedChat} from "../core/settings-schema.js";
const custom=id=>typeof id==="string"&&/^custom-[0-9a-z-]{1,64}$/.test(id);
const assertRevision=(actual,expected)=>{if(actual!==expected)failCommand("COMMAND_STALE")};
export function createCommandLibrary(store,{makeId=()=>crypto.randomUUID()}={}){
 let undo=null,tail=Promise.resolve();
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 // All command mutations use the storage transaction; no read/modify/write split.
 const update=fn=>store.updateCommandState(fn);
 async function list(language){
  const r=await store.read();return {...listCommands(r.data,language),revision:r.revision};
 }
 async function preview(id,language,variant){
  const r=await store.read();return {...previewCommand(r.data,id,language,variant),revision:r.revision};
 }
 async function create(name,text){
  const record=commandRecord(name,text),id="custom-"+makeId();
  if(!custom(id))failCommand("INVALID_COMMAND");
  const next=await update(d=>{
   if(Object.hasOwn(d.commands,id))failCommand("DUPLICATE_COMMAND");
   if(Object.keys(d.commands).length>=100)failCommand("COMMAND_LIMIT");
   return {...d,commands:{...d.commands,[id]:record}};
  });
  undo=null;return {id,revision:next.revision};
 }
 async function edit(id,name,text,expected){
  if(!custom(id))failCommand("BUILTIN_IMMUTABLE");
  const record=commandRecord(name,text);let previous;
  const next=await update((d,revision)=>{
   assertRevision(revision,expected);
   if(!Object.hasOwn(d.commands,id))failCommand("MISSING_COMMAND");
   previous=d.commands[id];return {...d,commands:{...d.commands,[id]:record}};
  });
  undo={id,previous,revision:next.revision};return {id,revision:next.revision};
 }
 async function undoEdit(id){
  if(!undo||undo.id!==id)failCommand("UNDO_UNAVAILABLE");
  const snapshot=undo;
  const next=await update((d,revision)=>{
   assertRevision(revision,snapshot.revision);
   if(!Object.hasOwn(d.commands,id))failCommand("MISSING_COMMAND");
   return {...d,commands:{...d.commands,[id]:snapshot.previous}};
  });
  undo=null;return {id,revision:next.revision};
 }
 async function remove(id,expected){
  if(!custom(id))failCommand("BUILTIN_IMMUTABLE");
  const next=await update((d,revision)=>{
   assertRevision(revision,expected);
   if(!Object.hasOwn(d.commands,id))failCommand("MISSING_COMMAND");
   const commands={...d.commands};delete commands[id];
   // Keep selected IDs visible as missing instead of silently changing a user's instructions.
   return {...d,commands,favoriteCommands:d.favoriteCommands.filter(x=>x!==id),recentCommands:d.recentCommands.filter(x=>x!==id)};
  });
  undo=null;return {id,revision:next.revision,suggestedId:DEFAULT_COMMAND_ID};
 }
 async function favorite(id,value){
  if(typeof value!=="boolean")failCommand("INVALID_BOOLEAN");
  const next=await update(d=>{
   if(!findCommand(d,id,"tr"))failCommand("MISSING_COMMAND");
   // Missing imported references are invisible in the library and must not
   // consume favorite capacity on an explicit favorite edit.
   const favorites=listCommands(d,"tr").favorites,ids=favorites.filter(x=>x!==id);
   return {...d,favoriteCommands:value?(favorites.includes(id)?favorites:[...ids,id]):ids};
  });
  return {revision:next.revision};
 }
 async function selectDefault(id){
  const next=await update(d=>{
   if(!findCommand(d,id,"tr"))failCommand("MISSING_COMMAND");
   return {...d,preferences:{...d.preferences,defaults:{...d.preferences.defaults,commandId:id}}};
  });
  return {revision:next.revision};
 }
 async function selectChat(identity,id){
  const key=verifiedChat(identity);
  const next=await update(d=>{
   if(!findCommand(d,id,"tr"))failCommand("MISSING_COMMAND");
   const current=d.chats[key];
   return {...d,chats:{...d.chats,[key]:{settings:{...(current?.settings??d.preferences.defaults),commandId:id},favorite:current?.favorite??false}}};
  });
  return {revision:next.revision};
 }
 async function prepare(id,language,variant,expectedText,expectedRevision){
  let result;
  const next=await update((d,revision)=>{
   assertRevision(revision,expectedRevision);
   result=previewCommand(d,id,language,variant);
   if(result.status!=="READY")failCommand("MISSING_COMMAND");
   if(result.text!==expectedText)failCommand("PREVIEW_MISMATCH");
   // Prune unavailable references before applying the visible history limit.
   const recent=listCommands(d,language).recent;
   return {...d,recentCommands:[id,...recent.filter(x=>x!==id)].slice(0,20)};
  });
  // Only preparation and recent history; no permission, clipboard, send or counter.
  return {...result,revision:next.revision};
 }
 return {
  list:language=>serial(()=>list(language)),
  preview:(id,language,variant)=>serial(()=>preview(id,language,variant)),
  create:(name,text)=>serial(()=>create(name,text)),
  edit:(id,name,text,revision)=>serial(()=>edit(id,name,text,revision)),
  undo:id=>serial(()=>undoEdit(id)),
  remove:(id,revision)=>serial(()=>remove(id,revision)),
  favorite:(id,value)=>serial(()=>favorite(id,value)),
  selectDefault:id=>serial(()=>selectDefault(id)),
  selectChat:(identity,id)=>serial(()=>selectChat(identity,id)),
  prepare:(id,language,variant,text,revision)=>serial(()=>prepare(id,language,variant,text,revision))
 };
}
