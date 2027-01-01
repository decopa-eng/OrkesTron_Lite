import test from "node:test";
import { localStore } from "../src/services/storage.js";
import { createHandler } from "../src/services/messaging.js";
import { capabilities } from "../src/adapters/chatgpt/capabilities.js";
import { validatePrompt } from "../src/prompts/validation.js";
async function syntheticCases(){
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url},request={version:1,type:"ui.status"};
  let record,reads=0;
  const storage=localStore({get:async k=>{reads++;return record===undefined?{}:{[k]:record}}});
  const build=()=>createHandler({storage,provider:capabilities,extensionId:"test",allowedUrls:[url]});
  const cases=[
    ["default",async()=>{const r=await build()(request,sender);assert(r.ok&&r.data.state.phase==="FOUNDATION"&&r.data.capabilities.automatic==="BLOCKED","default")}],
    ["recreation",async()=>{record={schemaVersion:1,phase:"FOUNDATION"};const before=reads;await build()(request,sender);assert((await build()(request,sender)).ok&&reads===before+2,"recreation")}],
    ["foreign sender",async()=>{const before=reads;assert((await build()(request,{id:"other",url})).error==="UNAUTHORIZED"&&reads===before,"foreign")}],
    ["foreign URL",async()=>{assert((await build()(request,{id:"test",url:"https://chatgpt.com/"})).error==="UNAUTHORIZED","url")}],
    ["tab sender",async()=>{assert((await build()(request,{...sender,tab:{id:1}})).error==="UNAUTHORIZED","tab")}],
    ["wrong version",async()=>{assert((await build()({...request,version:2},sender)).error==="INVALID_REQUEST","version")}],
    ["provider and extra fields",async()=>{assert((await build()({version:1,type:"provider.complete"},sender)).error==="INVALID_REQUEST"&&(await build()({...request,send:true},sender)).error==="INVALID_REQUEST","type")}],
    ["invalid state",async()=>{record={schemaVersion:999,phase:"FOUNDATION"};assert((await build()(request,sender)).error==="STATE_UNAVAILABLE"&&record.schemaVersion===999,"invalid")}],
    ["storage failure",async()=>{const h=createHandler({storage:{read:async()=>{throw Error("private")}},provider:capabilities,extensionId:"test",allowedUrls:[url]});const r=await h(request,sender);assert(r.error==="STATE_UNAVAILABLE"&&!JSON.stringify(r).includes("private"),"storage")}],
    ["prompt preserved",async()=>{assert(validatePrompt("  Türkçe\n").value==="  Türkçe\n"&&!validatePrompt(" ").ok&&!validatePrompt(null).ok,"prompt")}]
  ];
  const passed=[];for(const [name,run] of cases){await run();passed.push(name)}return passed;
}
test("foundation: ten synthetic contract cases",async()=>{await syntheticCases()});
