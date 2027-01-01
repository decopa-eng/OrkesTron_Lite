import test from "node:test";
import assert from "node:assert/strict";
import {catalog,DEFAULT_COMMAND_ID,CLOSING_COMMAND} from "../src/prompts/catalog.js";
import {validatePrompt,MAX_PROMPT_LENGTH} from "../src/prompts/validation.js";
import {createCommandLibrary} from "../src/services/command-library.js";
import {createSettingsStore,SETTINGS_KEY} from "../src/services/settings-store.js";
import {defaultSettings,verifiedChat} from "../src/core/settings-schema.js";
import {createHandler} from "../src/services/messaging.js";
const A={provider:"chatgpt",conversationId:"00000000-0000-0000-0000-000000000001",verified:true};
const B={...A,conversationId:"00000000-0000-0000-0000-000000000002"};
const ak=verifiedChat(A),bk=verifiedChat(B);
function fixture(){
 const map={};let n=0,fail=false;
 const area={async get(k){return Object.hasOwn(map,k)?{[k]:structuredClone(map[k])}:{}},async set(v){if(fail){fail=false;throw Error("quota")}Object.assign(map,structuredClone(v))}};
 const store=createSettingsStore(area);
 return {store,open:()=>createCommandLibrary(createSettingsStore(area),{makeId:()=>String(++n)}),library:createCommandLibrary(store,{makeId:()=>String(++n)}),fail:()=>{fail=true},map};
}
test("T04-01 ten bilingual stable factory commands and explicit closing",async()=>{
 const ids=Array.from({length:10},(_,i)=>"OP-"+String(i+1).padStart(2,"0"));
 for(const lang of ["tr","en"]){
  const c=catalog(lang);assert.deepEqual(c.map(x=>x.id),ids);assert.equal(new Set(c.map(x=>x.text)).size,10);
  assert.ok(c.every(x=>validatePrompt(x.text).ok));assert.ok(validatePrompt(CLOSING_COMMAND[lang]).ok);
  c[0].text="changed";assert.notEqual(catalog(lang)[0].text,"changed");
 }
 const f=fixture(),l=f.library;
 assert.equal((await l.list("tr")).defaultId,DEFAULT_COMMAND_ID);
 assert.equal((await l.preview("OP-06","en","closing")).text,CLOSING_COMMAND.en);
 assert.notEqual((await l.preview("OP-06","en","continue")).text,CLOSING_COMMAND.en);
 assert.ok(catalog("tr")[8].text.length<catalog("tr")[0].text.length);
 assert.ok(catalog("en")[8].text.length<catalog("en")[0].text.length);
 await assert.rejects(l.preview("OP-01","xx","continue"),/INVALID_CHOICE/);
});
test("T04-02 CRUD, immutable factory, undo, stale and failed write",async()=>{
 const f=fixture(),l=f.library;
 const {id}=await l.create("Özel","  Özgün\n");
 const original=await l.preview(id,"tr","continue");
 await assert.rejects(l.edit("OP-01","X","Y",original.revision),/BUILTIN_IMMUTABLE/);
 await assert.rejects(l.remove("OP-01",original.revision),/BUILTIN_IMMUTABLE/);
 const edited=await l.edit(id,"Özel 2","Değişiklik",original.revision);
 assert.equal((await l.preview(id,"tr","continue")).text,"Değişiklik");
 await assert.rejects(l.edit(id,"X","Y",original.revision),/COMMAND_STALE/);
 f.fail();await assert.rejects(l.edit(id,"X","Y",edited.revision));
 assert.equal((await l.preview(id,"tr","continue")).text,"Değişiklik");
 await l.undo(id);assert.equal((await l.preview(id,"tr","continue")).text,original.text);
 await assert.rejects(l.undo(id),/UNDO_UNAVAILABLE/);
 await l.selectDefault(id);
 await l.selectChat(A,id);
 await f.store.saveCheckpoint(A,3,{...defaultSettings(),commandId:id});
 const rev=(await l.list("tr")).revision;
 f.fail();await assert.rejects(l.remove(id,rev));
 assert.equal((await l.preview(id,"tr","continue")).status,"READY");
 await l.remove(id,rev);
 const missing=await l.preview(id,"tr","continue");
 assert.deepEqual({status:missing.status,suggestedId:missing.suggestedId},{status:"MISSING_COMMAND",suggestedId:"OP-01"});
 assert.equal((await l.list("tr")).missingDefault,true);
 assert.equal((await f.store.recover(A)).settings.commandId,id);
 assert.equal((await f.store.read()).data.chats[ak].settings.commandId,id);
});
test("T04-03 favorites, recent, defaults and per-chat independence persist",async()=>{
 const f=fixture(),l=f.library;
 const {id}=await l.create("Custom","Text");
 await l.favorite("OP-02",true);await l.favorite(id,true);await l.favorite("OP-02",true);
 await l.selectChat(A,"OP-04");await l.selectChat(B,id);await l.selectDefault("OP-06");
 for(const cmd of ["OP-02",id,"OP-02"]){const p=await l.preview(cmd,"en","continue");await l.prepare(cmd,"en","continue",p.text,p.revision)}
 const restarted=f.open(),view=await restarted.list("en");
 assert.deepEqual(view.favorites,["OP-02",id]);assert.deepEqual(view.recent,["OP-02",id]);assert.equal(view.defaultId,"OP-06");
 const d=(await f.store.read()).data;assert.equal(d.chats[ak].settings.commandId,"OP-04");assert.equal(d.chats[bk].settings.commandId,id);
 await restarted.remove(id,view.revision);const next=await restarted.list("en");
 assert.deepEqual(next.favorites,["OP-02"]);assert.deepEqual(next.recent,["OP-02"]);
});
test("T04-04 boundary and Unicode preservation; stale/mismatch preparation rejects",async()=>{
 const f=fixture(),l=f.library;
 for(const text of [""," \n","\t"])await assert.rejects(l.create("Name",text),/EMPTY_PROMPT/);
 for(const text of ["a".repeat(MAX_PROMPT_LENGTH-1),"a".repeat(MAX_PROMPT_LENGTH),"  Türkçe 😀\r\nİkinci satır\n"]){
  const {id}=await l.create("Komut",text);const p=await l.preview(id,"tr","continue");
  assert.equal(p.text,text);assert.equal((await f.store.read()).data.commands[id].text,text);
  await assert.rejects(l.prepare(id,"tr","continue",text+" ",p.revision),/PREVIEW_MISMATCH/);
  const out=await l.prepare(id,"tr","continue",text,p.revision);assert.equal(out.text,text);
  await assert.rejects(l.prepare(id,"tr","continue",text,p.revision),/COMMAND_STALE/);
 }
 await assert.rejects(l.create("Name","a".repeat(MAX_PROMPT_LENGTH+1)),/PROMPT_TOO_LONG/);
});
test("T04 integration: UI preview, preparation, unauthorized and unsupported mutations",async()=>{
 const f=fixture(),l=f.library,url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url};
 const h=createHandler({storage:{read:async()=>undefined},provider:()=>({}),extensionId:"test",allowedUrls:[url],settingsStore:f.store,commandLibrary:l});
 const send=(type,extra={},who=sender)=>h({version:1,type,...extra},who);
 const created=await send("ui.commands.create",{name:"Custom",text:"  Exact\n"});assert.equal(created.ok,true);
 const id=created.data.id,p=await send("ui.commands.preview",{id,language:"en",variant:"continue"});
 const q=await send("ui.commands.prepare",{id,language:"en",variant:"continue",text:p.data.text,revision:p.data.revision});
 assert.equal(q.ok,true);assert.equal(q.data.text,"  Exact\n");
 assert.equal((await send("ui.commands.list",{language:"en"}, {...sender,id:"foreign"})).error,"UNAUTHORIZED");
 assert.equal((await send("ui.commands.selectChat",{id,identity:A})).error,"INVALID_REQUEST");
 assert.equal((await send("ui.commands.prepare",{id,language:"en",variant:"continue",text:"x",revision:q.data.revision,send:true})).error,"INVALID_REQUEST");
 assert.equal(Object.keys((await f.store.read()).data.checkpoints).length,0);
});
