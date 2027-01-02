import {livePageAction,createLiveSend} from "/src/adapters/chatgpt/live-send.js";
import {readLiveControls,createLiveProbe} from "/src/adapters/chatgpt/live-probe.js";
import {createFeatureGate} from "/src/services/feature-gate.js";
import {createProtection} from "/src/services/protection.js";
import {createSettingsStore} from "/src/services/settings-store.js";
import {createSessions} from "/src/services/sessions.js";
import {createCommandLibrary} from "/src/services/command-library.js";
import {createDiagnostics} from "/src/services/diagnostics.js";
import {createTabAdapter} from "/src/adapters/chatgpt/tabs.js";
import {createChatTargets} from "/src/services/chat-targets.js";
import {createHandler} from "/src/services/messaging.js";
import {defaultSettings} from "/src/core/settings-schema.js";
const result=document.createElement("pre");result.id="fixture-result";result.textContent="RUNNING";document.body.append(result);
const $=id=>document.getElementById(id);
const check=(x,msg)=>{if(!x)throw Error(msg)};
async function until(fn,msg){for(let n=0;n<150;n++){if(fn())return;await new Promise(r=>setTimeout(r,20))}throw Error(msg)}
const ux={};let actions=0;
const click=id=>{actions++;$(id).click()};
const begin=()=>{actions=0};
const navigate=name=>{
 const nav=$("nav-"+name);
 if(nav.getAttribute("aria-current")!=="page")nav.click();
 check(nav.getAttribute("aria-current")==="page"&&!$(name+"-view").hidden,"visible workspace "+name);
 for(const other of ["sessions","commands","settings"])if(other!==name)check($(other+"-view").hidden,"inactive workspace "+other);
 check($("emergency").getBoundingClientRect().width>0&&!$("emergency").disabled,"global stop on "+name);
};
const record=(name,max)=>{check(actions<=max,"UX "+name+" "+actions+">"+max);ux[name]=actions};
const change=(id,value)=>{actions++;$(id).value=value;$(id).dispatchEvent(new Event("change",{bubbles:true}))};
const A="00000000-0000-0000-0000-000000000001",B="00000000-0000-0000-0000-000000000002",key="chatgpt:"+A;
const identity={provider:"chatgpt",conversationId:A,verified:true};
const tab=(id,uuid,title,active=false)=>({id,windowId:1,url:"https://chatgpt.com/c/"+uuid,title,active,autoDiscardable:true});
const tabs=new Map([[1,tab(1,A,"Alpha",true)],[2,tab(2,B,"Beta")],[3,tab(3,A,"Alpha duplicate")],[4,{id:4,windowId:1,url:"https://chatgpt.com/",title:"Unknown"}]]);
const db={},area={async get(k){return Object.hasOwn(db,k)?{[k]:structuredClone(db[k])}:{}},async set(v){Object.assign(db,structuredClone(v))}};
const store=createSettingsStore(area),sessions=createSessions(store,{manualRollover:true,liveConfirmed:true}),library=createCommandLibrary(store);
let focused=null,copied=null,allowed=true;
const adapter=createTabAdapter({tabs:{async query(){return [...tabs.values()]},async get(i){if(!tabs.has(i))throw Error("closed");return tabs.get(i)},async update(i){focused=i;tabs.get(i).active=true}},windows:{async update(){}},permissions:{async contains(){return allowed}}});
const powerCalls=[];let powerGranted=false;
const nativeTabs={async get(i){if(!tabs.has(i))throw Error("closed");return {...tabs.get(i)}},async update(i,v){Object.assign(tabs.get(i),v)}};
const protectionSession={};const protection=createProtection({tabs:nativeTabs,permissions:{async contains(x){return x.origins?allowed:powerGranted}},getPower:()=>({requestKeepAwake:x=>powerCalls.push(x),releaseKeepAwake:()=>powerCalls.push("release")}),local:area,session:{async get(k){return {[k]:protectionSession[k]}},async set(v){Object.assign(protectionSession,v)}},sessions});
const targets=createChatTargets({adapter,store,sessions,library,protection,manualRollover:true}),url="chrome-extension://fixture/src/ui/popup.html",sender={id:"fixture",url};
let scriptGranted=false,scriptPermissionResult=true;
let probeMs=0;
const liveProbe=createLiveProbe({adapter,permissions:{async contains(){return scriptGranted}},delay:async n=>{probeMs+=n},clock:{monotonic:()=>probeMs,wall:()=>10000+probeMs},execute:async config=>{check(config.world==="ISOLATED"&&(config.target.frameIds?.[0]===0||config.target.documentIds?.[0]==="fixture-document"),"isolated probe");return [{frameId:0,documentId:"fixture-document",result:{state:"GENERATING_HINT"}}]}});
const featureGate=createFeatureGate({area}),confirmedGate=createFeatureGate({area,field:"confirmed"});
const diagnostics=createDiagnostics({area,version:"fixture"});
const handler=createHandler({featureGate,confirmedGate,liveProbe,diagnostics,storage:{read:async()=>undefined},provider:()=>({}),extensionId:"fixture",allowedUrls:[url],settingsStore:store,commandLibrary:library,sessions,chatTargets:targets,protection});
let panelWindow=null,standalone=null;
globalThis.chrome.runtime={sendMessage:m=>handler(m,sender),getURL:p=>"chrome-extension://fixture/"+p};
globalThis.chrome.windows={async getCurrent(){return {id:7}}};
globalThis.chrome.sidePanel={async open(v){panelWindow=v.windowId}};
const event=()=>{const listeners=[];return {addListener:f=>listeners.push(f),emit:(...args)=>listeners.forEach(f=>f(...args))}};
globalThis.chrome.tabs={onUpdated:event(),onRemoved:event(),onReplaced:event(),async getCurrent(){const p=new URL(location.href).searchParams;return p.has("records")&&p.get("surface")!=="page"?undefined:{id:50}},async create(v){standalone=v.url}};
globalThis.chrome.permissions={onRemoved:event(),onAdded:event(),async request(x){if(x.permissions.includes("scripting")){if(scriptPermissionResult==="reject")throw Error("NATIVE_PERMISSION_FAILED");scriptGranted=scriptPermissionResult===true;return scriptPermissionResult}powerGranted=x.permissions.includes("power");return powerGranted}};
Object.defineProperty(navigator,"clipboard",{configurable:true,value:{async writeText(text){copied=text}}});
window.confirm=()=>true;
const benchmark=new URL(location.href).searchParams;
if(benchmark.has("records")){
 if(benchmark.get("surface")==="popup")chrome.extension={getViews:({type})=>type==="popup"?[globalThis]:[]};
 // Local synthetic native-tab fixture, shared by both exact UI source versions.
 const n=Number(benchmark.get("records")),prefix=benchmark.get("baseline")==="1"?"/baseline":"";
 if(![100,500].includes(n))throw Error("invalid benchmark size");
 tabs.clear();
 for(let i=1;i<=n;i++){
  const uuid="00000000-0000-0000-0000-"+String(i).padStart(12,"0");
  tabs.set(i,tab(i,uuid,"Synthetic chat "+String(i).padStart(4,"0"),i===1));
 }
 try{
  await import(prefix+"/src/ui/popup.js");
  await until(()=>!$("start").disabled&&$("preview").value&&$("chats").querySelectorAll(".chat-row").length===n,"benchmark initial ready");
  const forceLayout=()=>$("chats").getBoundingClientRect().height;
  forceLayout();
  window.r09Benchmark={
   initialMs:performance.now(),
   async measure(iterations=30,diagnostic=false){
    const times={search:[],clearSearch:[],selection:[],eventRefresh:[]};
    if(diagnostic){times.clearDispatch=[];times.clearLayout=[]}
    const measure=async(name,fn)=>{const start=performance.now();await fn();if(diagnostic&&name==="clearSearch"){const mid=performance.now();forceLayout();const end=performance.now();times.clearDispatch.push(mid-start);times.clearLayout.push(end-mid);times[name].push(end-start)}else{forceLayout();times[name].push(performance.now()-start)}};
    const setSearch=value=>{$("search").value=value;$("search").dispatchEvent(new Event("input",{bubbles:true}))};
    for(let i=0;i<iterations;i++){
     await measure("search",()=>{setSearch("Synthetic chat 0001");check($("chats").querySelectorAll(".chat-row").length===1,"benchmark search")});
     await measure("clearSearch",()=>{setSearch("");check($("chats").querySelectorAll(".chat-row").length===n,"benchmark clear")});
     await measure("selection",async()=>{
      const index=i%2===0?1:0;
      const buttons=$("chats").querySelectorAll('[data-focus-key^="choose:"]');
      buttons[index].click();
      await until(()=>!$("start").disabled&&$("preview").value.length>0,"benchmark selection");
     });
     await measure("eventRefresh",async()=>{
      const next="Synthetic chat "+String(n).padStart(4,"0")+" · "+i;
      tabs.get(n).title=next;
      chrome.tabs.onUpdated.emit(n,{title:next},tabs.get(n));
      await until(()=>$("chats").textContent.includes(next)&&!$("start").disabled,"benchmark event refresh");
     });
    }
    return times;
   },
   async measureNavigation(iterations=30){
    const times={detail:[],nav:[]};
    const measure=async(name,fn)=>{const start=performance.now();await fn();document.body.getBoundingClientRect();times[name].push(performance.now()-start)};
    for(let i=0;i<iterations;i++){
     $("back-to-list").click();
     check($("sessions-view").dataset.detail==="false","benchmark list before detail");
     await measure("detail",async()=>{
      $("chats").querySelectorAll('[data-focus-key^="choose:"]')[i%2].click();
      await until(()=>!$("start").disabled&&$("preview").value.length>0,"benchmark detail ready");
      check($("sessions-view").dataset.detail==="true"&&$("target-panel").getClientRects().length>0,"benchmark detail visible");
      $("target-panel").getBoundingClientRect();
     });
     await measure("nav",()=>{
      navigate("commands");$("commands-view").getBoundingClientRect();
      navigate("settings");$("settings-view").getBoundingClientRect();
      navigate("sessions");$("sessions-view").getBoundingClientRect();
     });
    }
    return times;
   }
  };
  result.textContent="PASS";
 }catch(e){result.textContent="FAIL: "+e.message;window.r09BenchmarkError=e.message}
}else try{
 const custom=await library.create("Exact","  Türkçe 😀\r\nSatır\n");
 await store.saveChat(identity,{...defaultSettings(),commandId:custom.id},false);
 await import("/src/ui/popup.js");
 await until(()=>!$("start").disabled&&$("preview").value.includes("Türkçe"),"initial preview");
 check($("chats").querySelectorAll(".chat-row").length===3,"grouping");
 check($("overview-active").textContent==="0"&&$("overview-attention").textContent==="1","local overview counts grouped rows and unknown attention");
 check($("sessions-view").dataset.recordState==="verified"&&$("session-record-note").hidden&&$("chat-count").textContent==="(3)","verified initial record has no stale warning");
 check($("chats").querySelectorAll(".chat-progress").length===0&&$("chats").querySelectorAll(".chat-state").length===3,"idle rows have state but no fabricated meter");
 check([...$("chats").querySelectorAll(".chat-info")].every(el=>el.querySelector(".chat-state")&&(!el.querySelector(".chat-reason")?el.querySelector(".chat-state").parentElement===el:true)),"ordinary metadata avoids nested layout without dropping state");
 check($("chats").querySelectorAll('.chat-state[data-tone="danger"]').length===1,"unknown identity retains explicit attention tone");
 check(document.documentElement.dataset.viewContext==="page"&&!$("open-panel").hidden&&$("open-page").hidden,"standalone only offers sidebar");
 check($("status").textContent==="","normal list does not duplicate status");
 check($("chats").querySelectorAll('input[type="checkbox"]:not([hidden])').length===0&&$("batch-toolbar").hidden,"selection controls initially quiet");
 const originalRows=[...$("chats").querySelectorAll(".chat-row")];
 const infoColumn=()=>getComputedStyle(originalRows[0].querySelector(".chat-info")).gridColumnStart;
 check(infoColumn()==="1","normal row metadata spans the title and action columns");
 click("selection-mode");check($("chats").querySelectorAll('input[type="checkbox"]:not([hidden])').length===3,"explicit selection mode");
 check(originalRows.every((row,i)=>$("chats").children[i]===row),"selection mode reuses stable rows");
 check(infoColumn()==="2","selection row metadata aligns after checkbox");
 click("selection-mode");check($("chats").querySelectorAll('input[type="checkbox"]:not([hidden])').length===0,"exit selection mode");
 check(originalRows.every((row,i)=>$("chats").children[i]===row),"selection exit reuses stable rows");
 check(infoColumn()==="1","selection exit restores full metadata width");
 change("chat-filter","attention");check($("chats").querySelectorAll(".chat-row").length===1&&$("chats").textContent.includes("Unknown"),"attention filter");
 change("chat-filter","active");check(!$("empty").hidden&&$("empty").textContent.includes("Eşleşen"),"empty filter distinct");
 check($("overview-active").textContent==="0"&&$("overview-attention").textContent==="1","overview is independent of visible filter");
 check($("selection-mode").disabled&&$("select-all").disabled&&$("clear-selection").hidden,"empty filter has no misleading selection actions");
 change("chat-filter","all");
 const beforeFilter=[...$("chats").querySelectorAll(".chat-row")],originalKeys=beforeFilter.map(el=>el.querySelector('[data-focus-key^="choose:"]').dataset.focusKey);
 const firstTitle=beforeFilter[0].querySelector('[data-focus-key^="choose:"]').title;
 $("search").value=firstTitle;$("search").dispatchEvent(new Event("input",{bubbles:true}));
 check($("chats").querySelectorAll(".chat-row").length===1&&$("chats").firstElementChild===beforeFilter[0],"filtered retained row identity");
 $("search").value="";$("search").dispatchEvent(new Event("input",{bubbles:true}));
 const restoredRows=[...$("chats").querySelectorAll(".chat-row")];
 check(restoredRows.length===beforeFilter.length&&restoredRows.every((el,i)=>el.querySelector('[data-focus-key^="choose:"]').dataset.focusKey===originalKeys[i]),"clear restores exact ordered row identities");
 check(restoredRows[0]===beforeFilter[0]&&restoredRows.slice(1).every((el,i)=>el!==beforeFilter[i+1]&&!beforeFilter[i+1].isConnected),"clear does not retain filtered-out DOM");
 navigate("sessions");const originalNavSend=chrome.runtime.sendMessage;let navMessages=0;
 chrome.runtime.sendMessage=m=>{navMessages++;return originalNavSend(m)};
 try{
  begin();click("nav-commands");navigate("commands");record("openCommands",1);
  begin();click("nav-settings");navigate("settings");record("openSettings",1);
  navigate("sessions");
  begin();click("nav-commands");click("nav-builder");check(!$("builder-panel").hidden&&$("commands-panel").hidden,"builder from sessions");record("openBuilder",2);
  click("nav-library");navigate("sessions");check(navMessages===0,"navigation is presentation only")
 }finally{chrome.runtime.sendMessage=originalNavSend}
 click("select-all");check($("selection-count").textContent==="2 seçili","nav selection initial");check($("select-all").disabled&&!$("clear-selection").hidden,"all visible selected; no redundant select all");check(!$("batch-toolbar").hidden,"contextual batch actions");
 change("chat-filter","attention");check($("selection-count").textContent==="0 seçili"&&$("batch-toolbar").hidden,"state filter prunes hidden selection");check($("select-all").disabled&&$("clear-selection").hidden&&!$("selection-mode").disabled,"empty selection can exit selection mode");
 change("chat-filter","all");click("select-all");
 navigate("commands");navigate("sessions");check($("selection-count").textContent==="0 seçili","hidden selection discarded");
 check($("chats").textContent.includes("Normal sohbet")&&$("chats").textContent.includes("Tür bilinmiyor")&&$("chats").textContent.includes("Başlatılmadı"),"chat type and idle state");
 const beta=tabs.get(2);const normalUrl=beta.url;beta.url="https://chatgpt.com/g/g-p-test/c/"+B;click("refresh");await until(()=>$("chats").textContent.includes("Proje sohbeti")&&!$("refresh").disabled,"project chat type");beta.url=normalUrl;click("refresh");await until(()=>!$("chats").textContent.includes("Proje sohbeti")&&!$("refresh").disabled,"normal chat restored");
 check($("mode").textContent.includes("kullanılamıyor"),"blocked mode disclosure");
 const literalTitle='<img id="r09-untrusted-title" src="invalid" onerror="window.r09Injected=true">';
 const literalText='<b id="r09-untrusted-command">Literal & text</b>';
 const literalName='<b>Literal command</b>';
 const originalTitle=beta.title;
 const literal=await library.create(literalName,literalText);
 beta.title=literalTitle;click("refresh");
 await until(()=>$("chats").textContent.includes(literalTitle)&&!$("refresh").disabled,"untrusted title preserved literally");
 check(!document.getElementById("r09-untrusted-title")&&!window.r09Injected,"title not interpreted as HTML");
 navigate("commands");change("library-command",literal.id);
 check($("command-name").value===literalName&&$("command-text").value===literalText,"untrusted command kept literal");
 check(!document.getElementById("r09-untrusted-command")&&!window.r09Injected,"command not interpreted as HTML");
 await library.remove(literal.id,(await store.read()).revision);
 beta.title=originalTitle;navigate("sessions");click("refresh");
 await until(()=>!$("refresh").disabled&&!$("chats").textContent.includes(literalTitle),"literal fixture cleanup");
 document.documentElement.dataset.literalSafety="PASS";
 
 navigate("settings");click("settings-feature");check(!$("auto-feature").checked&&!$("confirmed-feature").checked,"both features default off");
  for(const [field,key] of [["auto-feature","ol.features.v1"],["confirmed-feature","ol.features.confirmed.v1"]]){
   for(const result of ["reject",false,"unexpected"]){
    scriptPermissionResult=result;
    $(field).checked=true;$(field).dispatchEvent(new Event("change"));
    await until(()=>!$(field).disabled&&!$(field).checked&&!$("error").hidden&&$("error-code").textContent==="PERMISSION_DENIED","feature permission failure "+field);
    check(db[key]===undefined,"permission failure never persists enabled preference");
    check((await sessions.list()).length===0,"permission failure never starts session");
   }
  }
  scriptPermissionResult=true;
 $("auto-feature").checked=true;$("auto-feature").dispatchEvent(new Event("change"));await until(()=>db["ol.features.v1"]?.automatic===true&&!$("auto-feature").disabled,"explicit feature preference");
 check((await sessions.list()).length===0,"feature preference does not start");
 $("auto-feature").checked=false;$("auto-feature").dispatchEvent(new Event("change"));await until(()=>db["ol.features.v1"]?.automatic===false&&!$("auto-feature").disabled,"feature revoke");navigate("sessions");
 // Actual Chromium DOM classifier, separate from synthetic native execution transport.
 const probeFrame=document.createElement("iframe");document.body.append(probeFrame);
 await until(()=>probeFrame.contentDocument?.readyState==="complete","probe fixture document ready");
 const probeDoc=probeFrame.contentDocument,probeLoc={origin:"https://chatgpt.com",pathname:"/c/"+A},expected={origin:"https://chatgpt.com",path:"/c/"+A};
 const composer=probeDoc.createElement("textarea");composer.id="prompt-textarea";probeDoc.body.append(composer);
 const send=probeDoc.createElement("button");send.dataset.testid="send-button";send.textContent="send";probeDoc.body.append(send);
 check(readLiveControls(expected,probeDoc,probeLoc).state==="SEND_CONTROL_ENABLED","real DOM probe send");
 send.disabled=true;check(readLiveControls(expected,probeDoc,probeLoc).state==="SEND_CONTROL_DISABLED","real DOM probe disabled");
 send.remove();const stop=probeDoc.createElement("button");stop.dataset.testid="stop-button";stop.textContent="stop";probeDoc.body.append(stop);
 check(readLiveControls(expected,probeDoc,probeLoc).state==="GENERATING_HINT","real DOM probe generation");
 check(readLiveControls({origin:"https://chatgpt.com",path:"/wrong"},probeDoc,probeLoc).state==="UNKNOWN","real DOM probe route");probeFrame.remove();
 click("live-probe");await until(()=>$("live-probe-result").textContent.includes("Yanıt üretiliyor olabilir."),"user requested live hint");
 check($("live-probe-result").textContent.includes("İki kontrol örneği eşleşti."),"matching samples disclosure");
 check((await sessions.list()).length===0,"probe cannot start or count");
 // Real Chromium DOM for the single-submit function; native transport and grants are simulated.
 const frame=document.createElement("iframe");document.body.append(frame);await until(()=>frame.contentDocument?.readyState==="complete","send document ready");
 const d=frame.contentDocument,l={origin:"https://chatgpt.com",pathname:"/c/"+A},exp={origin:l.origin,path:l.pathname};
 const main=d.createElement("main");d.body.append(main);
 const oldTurn=d.createElement("div");oldTurn.dataset.messageAuthorRole="assistant";oldTurn.dataset.messageId="old-assistant";oldTurn.append(d.createElement("span"));oldTurn.firstChild.textContent="old response";const oldFinish=d.createElement("button");oldFinish.dataset.testid="copy-turn-action-button";oldFinish.textContent="copy";oldTurn.append(oldFinish);main.append(oldTurn);
 const form=d.createElement("form"),editor=d.createElement("textarea"),submit=d.createElement("button");editor.id="prompt-textarea";submit.type="button";submit.dataset.testid="send-button";submit.textContent="send";submit.disabled=true;form.append(editor,submit);d.body.append(form);
 editor.addEventListener("input",()=>{submit.disabled=!editor.value});
 const originalSend=chrome.runtime.sendMessage;let clicks=0,grants=0;
 chrome.runtime.sendMessage=async m=>{if(["live.authorize","live.commit"].includes(m.type)){grants++;return {ok:true}}return originalSend(m)};
 submit.addEventListener("click",()=>{clicks++;editor.value="";submit.disabled=true});
 try{
  editor.value="my existing draft";
  check((await livePageAction(exp,"submit","approved","old-assistant","operation",d,l)).status==="UNKNOWN"&&editor.value==="my existing draft"&&clicks===0,"existing draft untouched");
  editor.value="";
  check((await livePageAction(exp,"submit","approved","old-assistant","operation",d,l)).status==="ATTEMPTED"&&grants===2&&clicks===1,"single normal submit");
  const user=d.createElement("div");user.dataset.messageAuthorRole="user";user.dataset.messageId="new-user";const own=d.createElement("div");own.className="whitespace-pre-wrap";own.textContent="approved";user.append(own);main.append(user);
  const reply=d.createElement("div");reply.dataset.messageAuthorRole="assistant";reply.dataset.messageId="new-assistant";reply.textContent="new response";main.append(reply);
  const stopControl=d.createElement("button");stopControl.dataset.testid="stop-button";stopControl.textContent="stop";submit.hidden=true;form.append(stopControl);
  await new Promise(r=>setTimeout(r,0));stopControl.remove();submit.hidden=false;
  const finish=d.createElement("button");finish.dataset.testid="copy-turn-action-button";finish.textContent="copy";reply.append(finish);
  const obs=await livePageAction(exp,"observe","approved","old-assistant","operation",d,l);
  check(obs.match&&obs.turn==="new-assistant"&&obs.ready&&!Object.values(obs).includes("new response"),"completion metadata only");
  check(obs.started?.turn==="new-assistant"&&obs.started?.user==="new-user"&&obs.started.age>=0,"short generation captured in real DOM");
  await livePageAction(exp,"cleanup","","","operation",d,l);
  // A focus handler that creates a new draft must never be overwritten.
  user.remove();reply.remove();
  // A real focus transition is a precondition of this safety regression.
  // Blur alone can leave an iframe's focus context indeterminate.
  oldFinish.focus();
  await until(()=>d.hasFocus()&&d.activeElement===oldFinish,"focus-time draft fixture precondition");
  check(editor.value===""&&clicks===1,"focus-time fixture starts empty and unchanged");
  let focusDraftEvents=0;
  editor.addEventListener("focus",()=>{focusDraftEvents++;editor.value="new draft"},{once:true});
  const focusOutcome=await livePageAction(exp,"submit","approved","old-assistant","operation-2",d,l);
  check(focusDraftEvents===1&&focusOutcome.status==="UNKNOWN"&&editor.value==="new draft"&&clicks===1,
   "focus-time draft preserved "+JSON.stringify({focusDraftEvents,status:focusOutcome.status,draftPreserved:editor.value==="new draft",clicks,documentFocused:d.hasFocus(),editorFocused:d.activeElement===editor}));
  // ChatGPT typically uses a contenteditable composer, not a textarea.
  const rich=d.createElement("div");rich.id="prompt-textarea";rich.contentEditable="true";rich.style.cssText="min-height:24px;width:200px";rich.setAttribute("role","textbox");editor.replaceWith(rich);
  let inputSeen=false;
  rich.addEventListener("input",e=>{inputSeen=true;submit.disabled=!rich.innerText});
  const setCaret=()=>{const sel=d.getSelection(),range=d.createRange();range.selectNodeContents(rich);range.collapse(true);sel.removeAllRanges();sel.addRange(range)};
  rich.addEventListener("focus",setCaret);
  rich.focus();setCaret();
  const richResult=await livePageAction(exp,"submit","approved","old-assistant","operation-3",d,l);
  check(richResult.status==="ATTEMPTED"&&inputSeen&&rich.innerText==="approved"&&clicks===2,"contenteditable normal insert and send");
  await livePageAction(exp,"cleanup","","","operation-3",d,l);
  // A delayed final reply cannot extend the document-side grant.
  rich.innerText="";submit.disabled=true;rich.focus();setCaret();
  const realNow=d.defaultView.performance.now.bind(d.defaultView.performance);let jump=0;
  Object.defineProperty(d.defaultView.performance,"now",{configurable:true,value:()=>realNow()+jump});
  chrome.runtime.sendMessage=async m=>{if(m.type==="live.commit"){jump=6000;return {ok:true}}if(m.type==="live.authorize")return {ok:true};return originalSend(m)};
  try{check((await livePageAction(exp,"submit","approved","old-assistant","operation-4",d,l)).status==="UNKNOWN"&&clicks===2,"late document grant cannot click")}finally{delete d.defaultView.performance.now}
 }finally{chrome.runtime.sendMessage=originalSend;frame.remove()}
 click("select-all");check($("selection-count").textContent==="2 seçili","select all");
 $("search").value="Alpha";$("search").dispatchEvent(new Event("input"));check($("selection-count").textContent==="1 seçili","filtered selection");
 $("search").value="";$("search").dispatchEvent(new Event("input"));check($("selection-count").textContent==="1 seçili","hidden selection restored");
 change("turn-limit","0");await until(()=>$("turn-limit").getAttribute("aria-invalid")==="true"&&!$("error").hidden,"invalid input");check($("start").disabled,"invalid unsaved target must block start");
 change("turn-limit","51");await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.turnLimit===51,"autosave 51");
 begin();click("start");await until(()=>!$("copy").disabled,"manual session start");record("savedStart",1);check($("overview-active").textContent==="1","ready counts as local active");check($("start").hidden&&!$("copy-panel").hidden&&$("copy").classList.contains("primary")&&!$("pause").hidden,"manual ready contextual actions");
 const localMeter=()=>[...$("chats").querySelectorAll(".chat-row")].find(el=>el.querySelector('[data-focus-key="choose:'+key+'"]'))?.querySelector(".chat-progress");
 check(localMeter()?.value===0&&localMeter()?.max===(await sessions.list()).find(s=>s.chatKey===key)?.turnLimit&&localMeter()?.getAttribute("aria-hidden")==="true","ready local meter has verified zero");
 check($("target-record-count").textContent==="Yerel kayıt: 0/"+localMeter().max&&$("target-record-wait").hidden,"ready detail shows local record but no running wait");
 check(localMeter().closest(".chat-row").querySelector(".chat-record-count").textContent==="0/"+localMeter().max,"list and detail share valid recorded count");
 check(!$("variant-label").hidden&&$("variant-title").textContent==="Sonraki başlangıç talimatı"&&$("preview-label").textContent==="Oturumun sabit komutu","active immutable snapshot distinguishes future instruction");
 const fixed=$("preview").value;change("variant","closing");await until(()=>!$("variant").disabled,"future variant preview settled");check($("preview").value===fixed,"future instruction never changes current snapshot");change("variant","continue");await until(()=>!$("variant").disabled,"future variant restored");
 check(tabs.get(1).autoDiscardable===false,"selected tab protected");check(tabs.get(2).autoDiscardable===true,"other target unchanged");
 navigate("settings");click("settings-protection");$("system-awake").checked=true;$("system-awake").dispatchEvent(new Event("change"));await until(()=>powerCalls.at(-1)==="system"&&!$("copy").disabled,"opt-in system request");navigate("sessions");
 begin();click("copy");await until(()=>copied!==null,"clipboard");check(copied==="  Türkçe 😀\r\nSatır\n","exact clipboard CRLF");record("copyReady",1);
 check((await sessions.list())[0].count===0,"copy is not delivery");
 await until(()=>!$("refresh").disabled,"copy settled");
 check(localMeter()?.value===0,"clipboard copy never advances the local progress meter");
 check($("status").textContent==="Komut panoya kopyalandı. Gönderim yapılmadı.","successful copy has explicit local confirmation");
 const refreshFailureTransport=chrome.runtime.sendMessage;
 let failSettingsRead;
 try{
  chrome.runtime.sendMessage=m=>m.type==="ui.settings.read"?new Promise(resolve=>{failSettingsRead=()=>resolve({ok:false,error:"CONNECTION_LOST"})}):refreshFailureTransport(m);
  click("refresh");await until(()=>!!failSettingsRead,"initial settings read held");
  check($("status").textContent==="Durum okunuyor…"&&$("sessions-view").dataset.recordState==="stale","refresh replaces old success with loading");
  failSettingsRead();
  await until(()=>!$("refresh").disabled&&$("error-code").textContent==="CONNECTION_LOST","initial settings read failed");
  check($("status").textContent==="Sohbet listesi doğrulanamadı. Yenileyin."&&$("system-awake").indeterminate&&$("protection-status").textContent==="Bilinmiyor"&&$("diagnostic-enabled").indeterminate&&$("diagnostic-status").textContent==="Tanılama kullanılamıyor"&&$("copy").disabled,"failed first read shows unknown state instead of prior success");
  check(db["ol.protection.v1"].enabled===true,"failed read does not change saved protection preference");
 }finally{chrome.runtime.sendMessage=refreshFailureTransport}
 click("refresh");await until(()=>!$("copy").disabled&&!$("system-awake").indeterminate&&$("system-awake").checked,"initial settings read recovery");
 check($("status").textContent===""&&!$("error").hidden&&$("error-code").textContent==="CONNECTION_LOST","recovery clears loading but retains explicit error history");
 const copyTransport=chrome.runtime.sendMessage;let finishPreparation;
 try{
  chrome.runtime.sendMessage=async m=>{
   const response=await copyTransport(m);
   if(m.type==="ui.targets.prepare"){check(response.ok,"valid initial preparation");return new Promise(resolve=>{finishPreparation=()=>resolve(response)})}
   return response;
  };
  copied="stale preparation sentinel";click("copy");
  await until(()=>!!finishPreparation,"preparation reply held");
  chrome.tabs.onUpdated.emit(1,{title:"Alpha"},tabs.get(1));
  check($("sessions-view").dataset.recordState==="stale"&&!$("session-record-note").hidden&&$("chat-count").textContent==="(Bilinmiyor)","pending event marks last recorded status and total unknown");
  check(localMeter()&&getComputedStyle(localMeter()).display==="none","stale progress is not painted");
  check($("target-record-count").textContent==="Son yerel kayıt: 0/"+localMeter().max&&$("target-record-wait").hidden,"stale detail identifies recorded count and hides wait");
  finishPreparation();
  await until(()=>!$("refresh").disabled&&$("error-code").textContent==="SESSION_HALTED","stale preparation rejected");
  check(copied==="stale preparation sentinel","invalidated preparation cannot write clipboard");
  await until(()=>!$("copy").disabled,"fresh view restored");
  check($("sessions-view").dataset.recordState==="verified"&&$("session-record-note").hidden&&$("chat-count").textContent==="(3)"&&localMeter()&&getComputedStyle(localMeter()).display!=="none","verified refresh restores total and local progress");
  check($("target-record-count").textContent==="Yerel kayıt: 0/"+localMeter().max,"fresh detail restores local record label");
 }finally{chrome.runtime.sendMessage=copyTransport}
 check((await sessions.list())[0].count===0,"stale preparation is not delivery");
 
 begin();click("pause");await until(()=>!$("resume").disabled,"pause");record("pause",1);check($("copy-panel").hidden&&!$("resume").hidden&&$("resume").classList.contains("primary"),"paused contextual actions");check(tabs.get(1).autoDiscardable===true,"pause restore");check(powerCalls.at(-1)==="release","pause power release");
 click("resume");await until(()=>!$("copy").disabled,"resume");
 begin();click("focus");await until(()=>focused===1&&!$("copy").disabled,"focus");record("focus",1);
 focused=null;begin();actions++;[...$("chats").querySelectorAll("button")].find(x=>x.dataset.focusKey==="focus:"+key).click();
 await until(()=>focused===1&&!$("copy").disabled,"list row focus");record("listFocus",1);
 const stopTransport=chrome.runtime.sendMessage;
 try{
  chrome.runtime.sendMessage=m=>m.type==="ui.sessions.emergencyStop"?Promise.resolve({ok:false,error:"CONNECTION_LOST"}):stopTransport(m);
  click("emergency");await until(()=>$("stop-state").dataset.state==="failed"&&!$("refresh").disabled,"unverified stop");
  check($("copy").disabled&&$("resume").disabled&&!$("emergency").disabled,"unverified stop blocks session authority but allows retry");
  check(!$("stop-state").hidden&&!$("stop-state").querySelector("button"),"persistent unverified stop notice");
 }finally{chrome.runtime.sendMessage=stopTransport}
 let finishStop,finishRead;
 try{
  chrome.runtime.sendMessage=m=>m.type==="ui.settings.read"&&!finishRead?new Promise(resolve=>{finishRead=()=>resolve(stopTransport(m))}):m.type==="ui.sessions.emergencyStop"?new Promise(resolve=>{finishStop=()=>resolve(stopTransport(m))}):stopTransport(m);
  click("refresh");await until(()=>!!finishRead,"ordinary read held");
  begin();click("emergency");await until(()=>!!finishStop,"stop held");
  check($("stop-state").dataset.state==="pending"&&$("copy").disabled&&$("refresh").disabled,"pending stop blocks controls");
  finishRead();await new Promise(r=>setTimeout(r,100));
  check($("copy").disabled&&$("start").disabled&&$("stop-state").dataset.state==="pending","ordinary completion cannot reopen pending stop");
  finishStop();await until(()=>!$("start").disabled&&$("stop-state").dataset.state==="verified","stop verified after fresh read");
 }finally{chrome.runtime.sendMessage=stopTransport}
 check((await sessions.list())[0].phase==="STOPPED","emergency");record("stopAll",1);check(tabs.get(1).autoDiscardable===true,"stop restore");check(powerCalls.at(-1)==="release","stop power release");
 navigate("settings");click("settings-protection");
 const protectionSet=area.set;
 try{
  area.set=async v=>{if(Object.hasOwn(v,"ol.protection.v1")&&v["ol.protection.v1"].enabled===false)throw Error("fixture opt-out write failed");return protectionSet(v)};
  $("system-awake").checked=false;$("system-awake").dispatchEvent(new Event("change"));
  await until(()=>!$("system-awake").disabled&&!$("error").hidden&&$("error-code").textContent==="PROTECTION_STORAGE_ERROR","failed power preference write");
  check(!$("system-awake").checked&&db["ol.protection.v1"].enabled===true&&$("protection-detail").textContent.includes("Koruma doğrulanamadı"),"failed opt-out shows fenced state and error");
 }finally{area.set=protectionSet}
 $("system-awake").checked=false;$("system-awake").dispatchEvent(new Event("change"));await until(()=>db["ol.protection.v1"].enabled===false&&!$("system-awake").disabled,"power opt-out recovered");
 check(!$("error").hidden&&$("error-code").textContent==="PROTECTION_STORAGE_ERROR","recovered preference preserves error until explicit dismissal");
 const protectionRead=chrome.runtime.sendMessage;
 try{
  chrome.runtime.sendMessage=m=>m.type==="ui.protection.status"?Promise.reject(Error("CONNECTION_LOST")):protectionRead(m);
  click("refresh");await until(()=>!$("refresh").disabled&&$("error-code").textContent==="CONNECTION_LOST","protection read unavailable");
  check($("system-awake").indeterminate&&$("protection-detail").textContent==="Bilinmiyor","protection failed read shows unknown");
 }finally{chrome.runtime.sendMessage=protectionRead}
 click("refresh");await until(()=>!$("refresh").disabled&&!$("system-awake").indeterminate,"protection read recovered");
 check(!$("system-awake").checked&&db["ol.protection.v1"].enabled===false,"recovered read shows actual preference");
 const savedPowerRequest=chrome.permissions.request,powerTransport=chrome.runtime.sendMessage;
 let deniedPowerWrites=0;
 try{
  chrome.runtime.sendMessage=m=>{if(m.type==="ui.protection.set")deniedPowerWrites++;return powerTransport(m)};
  for(const reject of [false,true]){
   chrome.permissions.request=()=>reject?Promise.reject(Error("synthetic permission rejection")):Promise.resolve(false);
   $("system-awake").checked=true;$("system-awake").dispatchEvent(new Event("change"));
   await until(()=>!$("system-awake").disabled&&$("error-code").textContent==="POWER_PERMISSION_DENIED","power permission denial/rejection settled");
   check(!$("system-awake").checked&&!$("system-awake").indeterminate&&db["ol.protection.v1"].enabled===false&&deniedPowerWrites===0,"denied power permission restores verified preference without write");
  }
  chrome.permissions.request=()=>{throw Error("synthetic synchronous permission failure")};
  chrome.runtime.sendMessage=m=>{if(m.type==="ui.protection.status")return Promise.reject(Error("CONNECTION_LOST"));if(m.type==="ui.protection.set")deniedPowerWrites++;return powerTransport(m)};
  $("system-awake").checked=true;$("system-awake").dispatchEvent(new Event("change"));
  await until(()=>!$("system-awake").disabled&&$("system-awake").indeterminate,"denied power permission with unavailable read");
  check($("protection-detail").textContent==="Bilinmiyor"&&deniedPowerWrites===0&&db["ol.protection.v1"].enabled===false,"unknown power read is not a verified preference");
 }finally{chrome.permissions.request=savedPowerRequest;chrome.runtime.sendMessage=powerTransport}
 click("refresh");await until(()=>!$("refresh").disabled&&!$("system-awake").indeterminate&&!$("system-awake").checked,"power permission failure recovery");
 navigate("sessions");
 // Native select open + choose counted separately; fixture dispatches the committed selection.
 begin();actions++;change("command","OP-02");await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.commandId==="OP-02","ready command change");record("changeCommand",2);
 change("command",custom.id);await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.commandId===custom.id,"restore original command");
 const details=$("reset").closest("details");details.open=false;
 const oldDelay=$("delay").value;const newDelay=oldDelay==="7"?"8":"7";
 begin();actions++;details.querySelector("summary").click();check(details.open,"target advanced open");
 change("delay",newDelay);await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.delaySeconds===Number(newDelay),"target advanced saved");record("targetSettings",2);
 change("delay",oldDelay);await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.delaySeconds===Number(oldDelay),"target advanced restored");
 click("set-defaults");
 await until(()=>!$("start").disabled&&db["ol.settings"].data.preferences.defaults.turnLimit===51,"set defaults");
 details.open=false;
 const chooseBeta=()=>[...$("chats").querySelectorAll("button")].find(x=>x.dataset.focusKey==="choose:chatgpt:"+B);
 begin();actions++;chooseBeta().click();await until(()=>!$("start").disabled&&$("target-heading").textContent==="Beta","choose new target");
 actions++;details.open=true;click("reset");await until(()=>!$("start").disabled&&db["ol.settings"].data.chats["chatgpt:"+B]?.settings.turnLimit===51,"reset to defaults");record("configureDefaults",3);
 // Copy from Beta to Alpha after setting a distinct source. Three logical actions:
 // select visible targets, choose the source, apply reviewed settings.
 change("turn-limit","52");await until(()=>!$("start").disabled&&db["ol.settings"].data.chats["chatgpt:"+B].settings.turnLimit===52,"distinct copy source");
 begin();click("select-all");actions++;chooseBeta().click();await until(()=>!$("batch-copy").disabled,"reviewed bulk source");
 click("batch-copy");await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.turnLimit===52,"bulk copy");record("bulkApply",3);
 check($("batch-results").querySelector(".batch-result-heading")?.textContent==="Ayar kopyalama sonucu"&&$("batch-results").querySelectorAll('.batch-result-row[data-outcome="success"]').length===1&&$("batch-results").querySelector(".batch-result-state")?.textContent==="Yerel işlem başarılı","batch copy reports actual operation and local result");
 const alpha=[...$("chats").querySelectorAll("button")].find(x=>x.dataset.focusKey==="choose:"+key);alpha.click();await until(()=>!$("start").disabled&&$("target-heading").textContent==="Alpha","restore Alpha");
 check(document.querySelectorAll("main").length===1,"single dashboard");ux.mainScreens=1;
 check(!$("error").hidden,"persistent error until dismissal");const errorDetails=$("error").querySelector("details");errorDetails.open=false;
 begin();actions++;errorDetails.querySelector("summary").click();check(errorDetails.open&&$("error-text").textContent&&$("error-code").textContent,"error reason and technical code");record("errorReason",1);
 click("clear-error");check($("error").hidden,"explicit error dismissal");
 document.documentElement.dataset.ux=JSON.stringify(ux);
 navigate("commands");
 check(!$("commands-panel").hidden&&$("builder-panel").hidden,"library workspace default");
 const initialLibraryId=$("library-command").value,defaultOption=[...$("library-command").options].find(o=>o.textContent.endsWith(" · Varsayılan"));
 check(!!defaultOption,"persisted default is present in native list");change("library-command",defaultOption.value);
 check($("command-default").textContent==="Mevcut varsayılan"&&$("command-default").disabled,"current default has truthful action label");change("library-command",initialLibraryId);
 change("library-filter","builtin");check($("library-count").textContent.startsWith("10 /"),"ten built-ins");
 change("library-filter","all");change("library-command",custom.id);
 check($("command-edit").disabled&&!$("command-delete").disabled,"clean custom editor");
 check($("command-editor-status").dataset.state==="clean","clean editor state");
 $("library-search").value="no-match";$("library-search").dispatchEvent(new Event("input"));
 check($("library-command").value===custom.id&&$("library-count").textContent.startsWith("0 /"),"filter preserves editor identity");
 $("library-search").value="";$("library-search").dispatchEvent(new Event("input"));
 $("command-name").value="Exact copy";$("command-name").dispatchEvent(new Event("input"));
 check(!$("command-edit").disabled&&$("command-delete").disabled,"dirty custom editor");
 check($("command-editor-status").dataset.state==="dirty","dirty editor visibly marked");
 click("command-new");await until(()=>Object.values(db["ol.settings"].data.commands).some(c=>c.name==="Exact copy"&&c.text==="  Türkçe 😀\r\nSatır\n")&&!$("command-delete").disabled,"copy retains exact CRLF");
 const newId=$("library-command").value;check(newId!==custom.id,"new command selected");
 $("command-text").value="edited";$("command-text").dispatchEvent(new Event("input"));click("command-edit");
 await until(()=>db["ol.settings"].data.commands[newId]?.text==="edited"&&!$("command-undo").disabled,"custom edit");
 click("command-undo");await until(()=>db["ol.settings"].data.commands[newId]?.text==="  Türkçe 😀\r\nSatır\n"&&!$("command-delete").disabled,"custom undo exact");
 check($("command-favorite").textContent==="Favoriye ekle","favorite action before selection");
 click("command-favorite");await until(()=>db["ol.settings"].data.favoriteCommands.includes(newId)&&!$("command-favorite").disabled,"favorite");
 check($("command-favorite").textContent==="Favoriden çıkar","favorite action follows persisted state");
 check($("command-default").textContent==="Varsayılan yap"&&!$("command-default").disabled,"nondefault action label");
 change("library-filter","favorites");check($("library-command").value===newId,"favorite filter");
 change("library-filter","all");click("command-delete");await until(()=>!db["ol.settings"].data.commands[newId]&&!$("builder-reset").disabled,"custom delete");
 change("library-command","OP-01");check($("command-delete").disabled&&$("command-edit").disabled,"builtin immutable");
 const turkishBuiltin=$("command-text").value;
 click("nav-builder");check($("commands-panel").hidden&&!$("builder-panel").hidden,"builder separate workspace");
 await until(()=>$("builder-output").value.length>0,"builder preview");
 const defaultBuilderText=$("builder-output").value,defaultBuilderTask=$("builder-task").value;
 change("builder-task","audit");await until(()=>$("builder-warnings").textContent.includes("atlandı"),"builder read only");
 const exactBuilderText=$("builder-output").value;copied=null;click("builder-copy");await until(()=>copied===exactBuilderText&&!$("builder-copy").disabled,"exact builder clipboard");
 $("builder-name").value="Builder test";$("builder-name").dispatchEvent(new Event("input"));click("builder-save");await until(()=>Object.values(db["ol.settings"].data.commands).some(c=>c.name==="Builder test")&&!$("start").disabled,"builder save");
 click("builder-reset");await until(()=>!$("builder-reset").disabled&&$("builder-output").value===defaultBuilderText&&$("builder-task").value===defaultBuilderTask,"builder reset exact default");
 change("builder-task","audit");await until(()=>$("builder-warnings").textContent.includes("atlandı"),"builder audit restored");
 $("builder-extra").value="  Extra draft 😀";$("builder-extra").dispatchEvent(new Event("input"));check($("builder-copy").disabled&&$("builder-save").disabled,"stale builder preview disabled immediately");
 await until(()=>$("builder-output").value.includes("Extra draft"),"builder draft");navigate("settings");click("settings-appearance");
 const builderLanguageTransport=chrome.runtime.sendMessage;
 try{
  chrome.runtime.sendMessage=m=>m.type==="ui.commands.list"?Promise.resolve({ok:false,error:"CONNECTION_LOST"}):builderLanguageTransport(m);
  change("language","en");
  await until(()=>document.documentElement.lang==="en"&&!$("refresh").disabled&&$("error-code").textContent==="CONNECTION_LOST","interrupted language refresh");
  check($("builder-copy").disabled&&$("builder-save").disabled&&$("builder-output").value===""&&$("builder-length").dataset.state==="stale","old language preview cannot remain usable");
  check($("builder-extra").value==="  Extra draft 😀"&&$("builder-task").value==="audit","interrupted language refresh retains draft");
  change("builder-depth",$("builder-depth").value);
  check($("builder-copy").disabled&&$("builder-output").value==="","stale language options cannot regenerate preview");
 }finally{chrome.runtime.sendMessage=builderLanguageTransport}
 click("refresh");
 await until(()=>document.documentElement.lang==="en"&&!$("start").disabled&&$("builder-output").value.includes("Extra draft")&&!$("builder-copy").disabled,"English UI");
 check($("builder-length").dataset.state==="ready","recovered preview state");
 click("clear-error");
 check($("emergency").textContent==="Stop all","English static button");
 check($("mode").textContent.includes("unavailable"),"English mode disclosure");
 check($("builder-task").value==="audit","draft task preserved");
 check($("builder-extra").value==="  Extra draft 😀","draft extra preserved");
 check($("builder-warnings").textContent.includes("read-only"),"English warnings");
 check($("command-text").value!==turkishBuiltin&&$("library-command").value==="OP-01","clean builtin editor follows language");
 check($("preview").value.includes("Türkçe"),"custom text untranslated");check($("nav-sessions").textContent==="Sessions","English navigation");navigate("sessions");
 click("select-all");check($("selection-count").textContent==="2 selected","English dynamic selection");
 click("batch-review");await until(()=>!$("batch-panel").hidden&&!$("batch-start").disabled,"English batch preview");
 check($("batch-items").querySelectorAll("textarea").length===2,"batch full previews");check(!$("batch-results").children.length,"all eligible preview has no stale result rows");click("batch-cancel");check($("batch-panel").hidden&&$("batch-start").disabled,"explicit batch cancel");click("batch-review");await until(()=>!$("batch-panel").hidden&&!$("batch-start").disabled,"second batch preview");const editorBefore=$("command-text").value,modeBefore=$("session-mode").value,stopBefore=$("emergency").disabled;
 $("search").value="no-match";$("search").dispatchEvent(new Event("input"));
 check($("batch-panel").hidden&&$("batch-start").disabled&&$("batch-toolbar").hidden&&$("select-all").disabled,"search invalidates batch and prunes hidden selection");
 check($("command-text").value===editorBefore&&$("session-mode").value===modeBefore&&$("emergency").disabled===stopBefore,"search preserves independent controls");
 $("search").value="";$("search").dispatchEvent(new Event("input"));click("select-all");click("batch-review");
 await until(()=>!$("batch-panel").hidden&&!$("batch-start").disabled,"batch review after filter reset");
 navigate("commands");navigate("sessions");check($("batch-panel").hidden&&$("batch-start").disabled,"navigation invalidates batch");navigate("settings");click("settings-appearance");
 click("settings-back");click("settings-backup");
 $("backup-text").value="{";$("backup-text").dispatchEvent(new Event("input"));
 click("backup-preview");await until(()=>!$("backup-preview").disabled&&$("error-code").textContent==="INVALID_BACKUP","English invalid backup");
 check($("error-text").textContent==="Backup is not valid JSON."&&$("backup-apply").disabled,"English specific backup error");
 click("clear-error");click("settings-back");click("settings-appearance");
 const appearanceTransport=chrome.runtime.sendMessage;
 const initialTheme=$("theme").value;
 try{
  chrome.runtime.sendMessage=m=>m.type==="ui.settings.appearance"?Promise.resolve({ok:false,error:"WRITE_UNVERIFIED"}):appearanceTransport(m);
  change("theme","dark");await until(()=>!$("theme").disabled&&$("error-code").textContent==="WRITE_UNVERIFIED","appearance rejected write");
  check($("theme").value===initialTheme&&document.documentElement.dataset.theme===initialTheme&&db["ol.settings"].data.preferences.theme===initialTheme,"failed appearance write restores verified preference");
  click("clear-error");
  chrome.runtime.sendMessage=async m=>{if(m.type!=="ui.settings.appearance")return appearanceTransport(m);const r=await appearanceTransport(m);check(r.ok,"appearance fixture committed");return {ok:false,error:"WRITE_UNVERIFIED"}};
  change("theme","dark");await until(()=>!$("theme").disabled&&$("error-code").textContent==="WRITE_UNVERIFIED","appearance lost acknowledgement");
  check($("theme").value==="dark"&&document.documentElement.dataset.theme==="dark"&&db["ol.settings"].data.preferences.theme==="dark","ambiguous write rereads actual saved preference");
  click("clear-error");
 }finally{chrome.runtime.sendMessage=appearanceTransport}
 change("theme","dark");await until(()=>document.documentElement.dataset.theme==="dark"&&!$("start").disabled,"dark theme");
 change("font-scale","1.5");await until(()=>getComputedStyle(document.documentElement).fontSize==="21px"&&!$("start").disabled,"150 percent text");
 $("compact").checked=true;$("compact").dispatchEvent(new Event("change"));await until(()=>document.documentElement.dataset.compact==="true"&&!$("start").disabled,"compact layout");
 $("visual-notifications").checked=false;$("visual-notifications").dispatchEvent(new Event("change"));await until(()=>db["ol.settings"].data.preferences.visualNotifications===false&&!$("start").disabled,"notification preference");
 click("open-panel");await until(()=>panelWindow===7,"native panel API fixture");
 check($("open-page").hidden,"current standalone page never offers duplicate page");
 const {openStandalone}=await import("/src/ui/presentation.js");await openStandalone(chrome);check(standalone==="chrome-extension://fixture/src/ui/popup.html","standalone API fixture");
 change("language","tr");await until(()=>document.documentElement.lang==="tr"&&!$("start").disabled&&$("builder-output").value.includes("Extra draft"),"Turkish restored");
 check($("emergency").textContent==="Tümünü durdur","Turkish static restored");
 click("settings-back");check(!$("settings-index").hidden&&$("appearance-panel").hidden,"settings category back");
 click("settings-defaults");check(!$("defaults-panel").hidden&&$("default-turns-value").textContent===String(db["ol.settings"].data.preferences.defaults.turnLimit),"actual saved defaults");
 click("settings-back");click("settings-backup");
 $("backup-text").value=await store.exportBackup();$("backup-text").dispatchEvent(new Event("input"));
 click("backup-preview");await until(()=>!$("backup-apply").disabled&&$("backup-summary").textContent.includes("Mevcut oturum"),"backup exact preview");
 click("settings-back");click("settings-backup");check($("backup-apply").disabled&&!$("backup-summary").textContent,"category exit invalidates backup approval");
 click("backup-preview");await until(()=>!$("backup-apply").disabled,"backup preview again");
 const oldBackupText=$("backup-text").value;
 const selectBackupFile=file=>{const transfer=new DataTransfer();transfer.items.add(file);$("backup-file").files=transfer.files;$("backup-file").dispatchEvent(new Event("change"))};
 selectBackupFile(new File(["x".repeat(512*1024+1)],"oversized.json"));
 await until(()=>!$("backup-preview").disabled&&$("error-code").textContent==="BACKUP_TOO_LARGE","oversized backup rejected");
 check($("error-text").textContent==="Yedek 512 KiB sınırını aşıyor.","Turkish size error");
 check($("backup-apply").disabled&&!$("backup-summary").textContent&&$("backup-text").value===oldBackupText,"oversized backup invalidates previous approval");
 click("clear-error");
 click("backup-preview");await until(()=>!$("backup-apply").disabled,"backup explicitly previewed after oversized file");
 const fileReadDescriptor=Object.getOwnPropertyDescriptor(File.prototype,"text");
 try{
  Object.defineProperty(File.prototype,"text",{configurable:true,value:async()=>{throw Error("READ_FAILED")}});
  selectBackupFile(new File(["{}"],"unreadable.json"));
  await until(()=>!$("backup-preview").disabled&&$("error-code").textContent==="BACKUP_READ_FAILED","unreadable backup rejected");
  check($("error-text").textContent==="Yedek dosyası okunamadı. Önceki metin korundu; yeniden önizleyin.","Turkish read error");
  check($("backup-apply").disabled&&!$("backup-summary").textContent&&$("backup-text").value===oldBackupText,"failed backup read invalidates previous approval");
 }finally{if(fileReadDescriptor)Object.defineProperty(File.prototype,"text",fileReadDescriptor);else delete File.prototype.text}
 click("clear-error");
 click("backup-preview");await until(()=>!$("backup-apply").disabled,"backup explicitly previewed after read failure");
 selectBackupFile(new File([oldBackupText+" "],"valid.json"));
 try{
  await until(()=>!$("backup-preview").disabled&&$("backup-text").value===oldBackupText+" ","replacement backup loaded");
 }catch(e){
  // Diagnostic metadata only; do not expose backup content or relax equality.
  throw Error(e.message+" "+JSON.stringify({busy:$("backup-preview").disabled,errorCode:$("error-code").textContent,expectedLength:oldBackupText.length+1,actualLength:$("backup-text").value.length,fileSize:$("backup-file").files[0]?.size,approvalEnabled:!$("backup-apply").disabled}));
 }
 check($("backup-apply").disabled&&!$("backup-summary").textContent,"valid replacement also requires new approval");
 click("backup-preview");await until(()=>!$("backup-apply").disabled,"replacement backup explicitly previewed");
 const unsupportedBackup=JSON.parse($("backup-text").value);unsupportedBackup.version=99;
 $("backup-text").value=JSON.stringify(unsupportedBackup);$("backup-text").dispatchEvent(new Event("input"));
 click("backup-preview");await until(()=>!$("backup-preview").disabled&&$("error-code").textContent==="UNSUPPORTED_BACKUP","unsupported backup version");
 check($("error-text").textContent==="Yedek biçimi veya sürümü desteklenmiyor."&&$("backup-apply").disabled,"Turkish unsupported backup error");
 click("clear-error");$("backup-text").value=oldBackupText;$("backup-text").dispatchEvent(new Event("input"));
 click("backup-preview");await until(()=>!$("backup-apply").disabled,"valid backup restored for remaining checks");
 $("backup-text").dispatchEvent(new Event("input"));check($("backup-apply").disabled,"backup input invalidation");
 const backupTransport=chrome.runtime.sendMessage;let finishBackup;
 try{
  chrome.runtime.sendMessage=m=>m.type==="ui.backup.preview"?new Promise(resolve=>{finishBackup=()=>resolve(backupTransport(m))}):backupTransport(m);
  click("backup-preview");await until(()=>!!finishBackup,"backup preview held");check($("backup-text").disabled,"backup text locked during preview");
  $("backup-text").value+=" ";$("backup-text").dispatchEvent(new Event("input"));finishBackup();
  await until(()=>!$("backup-preview").disabled,"late backup response settled");
  check($("backup-apply").disabled&&!$("backup-summary").textContent,"late backup response cannot restore approval");
 }finally{chrome.runtime.sendMessage=backupTransport}
 click("settings-back");click("settings-diagnostic");await until(()=>$("diagnostic-status").textContent.includes("Yerel olay")&&!$("diagnostic-enabled").disabled,"diagnostic status");
 $("diagnostic-enabled").checked=true;$("diagnostic-enabled").dispatchEvent(new Event("change"));
 await until(()=>db["ol.diagnostics.v1"]?.enabled===true&&!$("diagnostic-enabled").disabled,"diagnostic explicit opt-in");
 $("diagnostic-enabled").checked=false;$("diagnostic-enabled").dispatchEvent(new Event("change"));
 await until(()=>db["ol.diagnostics.v1"]?.enabled===false&&!$("diagnostic-enabled").disabled,"diagnostic opt-out");
 const diagnosticSet=area.set;
 try{
  area.set=async v=>{if(Object.hasOwn(v,"ol.diagnostics.v1"))throw Error("fixture write rejected");return diagnosticSet(v)};
  $("diagnostic-enabled").checked=true;$("diagnostic-enabled").dispatchEvent(new Event("change"));
  await until(()=>!$("diagnostic-enabled").disabled&&$("error-code").textContent==="DIAGNOSTICS_UNAVAILABLE","failed diagnostic opt-in");
  check(!$("diagnostic-enabled").checked&&db["ol.diagnostics.v1"].enabled===false&&!$("error").hidden,"failed diagnostic preference is visible and off");
  click("clear-error");
 }finally{area.set=diagnosticSet}
 await diagnostics.record("CONNECTION_LOST");
 const priorDiagnostics=structuredClone(db["ol.diagnostics.v1"]);
 try{
  area.set=async v=>{if(Object.hasOwn(v,"ol.diagnostics.v1"))throw Error("fixture clear rejected");return diagnosticSet(v)};
  click("diagnostic-clear");await until(()=>!$("diagnostic-clear").disabled&&$("error-code").textContent==="DIAGNOSTICS_UNAVAILABLE"&&!$("error").hidden,"failed diagnostic clear");
  check(JSON.stringify(db["ol.diagnostics.v1"])===JSON.stringify(priorDiagnostics)&&$("diagnostic-status").textContent==="Yerel olay: "+priorDiagnostics.events.length,"failed clear retains records and reports actual count");
  click("clear-error");
 }finally{area.set=diagnosticSet}
 click("diagnostic-clear");await until(()=>!$("diagnostic-clear").disabled&&db["ol.diagnostics.v1"].events.length===0,"explicit diagnostic clear recovery");
 const diagnosticsRead=chrome.runtime.sendMessage;
 try{
  chrome.runtime.sendMessage=m=>m.type==="ui.diagnostics.status"?Promise.reject(Error("CONNECTION_LOST")):diagnosticsRead(m);
  click("refresh");await until(()=>!$("refresh").disabled&&$("diagnostic-enabled").indeterminate,"diagnostics read unavailable");
  check($("diagnostic-status").textContent==="Tanılama kullanılamıyor","diagnostics read failure has no stale count");
 }finally{chrome.runtime.sendMessage=diagnosticsRead}
 click("refresh");await until(()=>!$("refresh").disabled&&!$("diagnostic-enabled").indeterminate&&$("diagnostic-status").textContent==="Yerel olay: 0","diagnostics read recovered");
 click("clear-error");

 click("settings-back");click("settings-defaults");click("defaults-edit");navigate("sessions");
 check($("advanced-chat").open&&$("sessions-view").dataset.detail==="true","defaults route to existing target settings");
 // Manual rollover via real extension UI and handler; native tabs and user actions simulated.
 $("advanced-chat").open=true;$("rollover-enabled").checked=true;$("rollover-enabled").dispatchEvent(new Event("change"));
 await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.rollover.enabled,"R07 enable");
 $("rollover-turns").checked=true;$("rollover-turns").dispatchEvent(new Event("change"));await until(()=>!$("rollover-interval").disabled&&!$("start").disabled,"R07 interval enabled");
 change("rollover-interval","0");await until(()=>$("rollover-interval").getAttribute("aria-invalid")==="true","R07 invalid interval");
 $("rollover-turns").checked=false;$("rollover-turns").dispatchEvent(new Event("change"));await until(()=>!$("start").disabled&&$("rollover-interval-box").hidden&&db["ol.settings"].data.chats[key].settings.rollover.turnInterval===10,"R07 inactive invalid field recover");
 click("start");await until(()=>!$("copy").disabled,"R07 ready");
 $("rollover-safe").checked=true;$("rollover-safe").dispatchEvent(new Event("change"));click("rollover-begin");
 await until(()=>!$("handoff-panel").hidden&&$("resume").disabled&&!$("handoff-cancel").disabled,"R07 reserved");navigate("commands");check(!$("pending-handoff").hidden,"pending transfer visible across workspaces");click("pending-handoff");navigate("sessions");check($("pending-handoff").hidden,"transfer link redundant in sessions");
 const C="00000000-0000-0000-0000-000000000003",ck="chatgpt:"+C;
 tabs.set(6,tab(6,C,"New chat"));tabs.delete(1);tabs.delete(3);click("refresh");
 await until(()=>$("handoff-candidate").options.length===2&&!$("handoff-candidate").disabled,"R07 closed source candidate");
 change("handoff-candidate","6");check($("handoff-commit").disabled,"R07 requires attestations");
 for(const id of ["handoff-new","handoff-context","handoff-safe"]){$(id).checked=true;$(id).dispatchEvent(new Event("change"))}
 check(!$("handoff-commit").disabled,"R07 explicit approval");click("handoff-commit");
 await until(()=>$("handoff-panel").hidden&&!$("resume").disabled&&$("target-heading").textContent==="New chat","R07 transfer paused");
 check(!db["ol.settings"].data.checkpoints[key]&&db["ol.settings"].data.checkpoints[ck].count===0,"R07 single checkpoint no count");
 click("resume");await until(()=>!$("copy").disabled,"R07 explicit resume");click("stop");await until(()=>!$("start").disabled,"R07 stop");
 tabs.delete(6);tabs.set(1,tab(1,A,"Alpha",true));tabs.set(3,tab(3,A,"Alpha duplicate"));click("refresh");
 await until(()=>!$("start").disabled&&$("target-heading").textContent==="Alpha","R07 restore original fixture view");
 const saved=(await store.read()).data.preferences;check(saved.fontScale===1.5&&saved.theme==="dark"&&saved.compact===true,"durable appearance");
 // Isolated CSS viewport: exercise every real workspace/subview without executing the application twice.
 const iframe=document.createElement("iframe");iframe.style.cssText="width:320px;height:900px;border:0;position:absolute;left:-10000px";document.body.append(iframe);
 const clone=document.documentElement.cloneNode(true);clone.querySelectorAll("script,#fixture-result").forEach(n=>n.remove());clone.querySelectorAll("details").forEach(n=>n.open=true);
 iframe.srcdoc="<!doctype html>"+clone.outerHTML;
 await until(()=>iframe.contentDocument?.readyState==="complete"&&iframe.contentDocument.querySelector("main")&&getComputedStyle(iframe.contentDocument.querySelector("main")).display==="grid","responsive stylesheet ready");
 const doc=iframe.contentDocument,win=iframe.contentWindow,root=doc.documentElement,el=id=>doc.getElementById(id);
 const views=["sessions","commands","settings"],categories=["defaults","appearance","protection","feature","backup","diagnostic"];
 const visibleNode=n=>n.getClientRects().length>0;
 const scene=(view,detail)=>{
  for(const v of views)el(v+"-view").hidden=v!==view;
  el("sessions-view").dataset.detail=String(detail==="detail");
  el("target-panel").hidden=false;
  el("commands-panel").hidden=detail==="builder";el("builder-panel").hidden=detail!=="builder";
  el("settings-index").hidden=detail!=="index";el("settings-back").hidden=detail==="index";
  for(const c of categories)el(c+"-panel").hidden=c!==detail;
 };
 const cases=[["sessions","list"],["sessions","detail"],["commands","library"],["commands","builder"],["settings","index"],...categories.map(c=>["settings",c])];
 const layoutEvidence=[];
 const layouts=[{width:280,height:440,scale:1,theme:"light",compact:false},{width:320,height:440,scale:2,theme:"dark",compact:true},{width:360,height:900,scale:1.5,theme:"light",compact:true},{width:480,height:900,scale:1,theme:"system",compact:false},{width:768,height:900,scale:1.5,theme:"dark",compact:false},{width:1200,height:900,scale:1,theme:"light",compact:false}];
 for(const c of layouts){
  iframe.style.width=c.width+"px";iframe.style.height=c.height+"px";
  root.style.setProperty("--font-scale",String(c.scale));root.dataset.theme=c.theme;root.dataset.compact=String(c.compact);
  await new Promise(r=>setTimeout(r,40));
  for(const [v,d] of cases){
   scene(v,d);
   const w=root.clientWidth,sw=root.scrollWidth;
   check(sw<=w+1,"layout overflow "+c.width+" "+c.scale+" "+v+"/"+d+" "+sw+"/"+w);
   check(visibleNode(el("emergency")),"global stop visible "+c.width+" "+v+"/"+d);
   check(el("emergency").getBoundingClientRect().height>=36,"global stop target size");
   // A zero-overflow check alone misses words fragmented into several lines.
   if(c.width===320&&c.scale===2){
    for(const label of doc.querySelectorAll(".workspace-nav button span,.command-nav button")){
     if(!visibleNode(label))continue;
     const range=doc.createRange();range.selectNodeContents(label);
     const rects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0);
     const lines=new Set(rects.map(r=>Math.round(r.top)));
     check(lines.size===1,"navigation label wraps at 200% "+label.textContent+" "+v+"/"+d);
    }
   }
   if(v==="sessions"){
    check(visibleNode(el("list-panel"))===(c.width>=768||d==="list"),"list visibility");
    check(visibleNode(el("target-panel"))===(c.width>=768||d==="detail"),"detail visibility");
    if(visibleNode(el("list-panel"))&&el("list-panel").dataset.selecting!=="true"){
     for(const item of el("chats").querySelectorAll(".chat-row")){
      const info=item.querySelector(".chat-info"),title=item.querySelector('[data-focus-key^="choose:"]');
      if(!info||!title)continue;
      const a=info.getBoundingClientRect(),b=title.getBoundingClientRect();
      check(win.getComputedStyle(info).gridColumnStart==="1"&&a.left<=b.left+1&&a.right>=b.right-1,"normal row metadata geometry "+c.width+" "+d);
     }
    }
   }
   for(const n of doc.querySelectorAll("button,input,select,textarea,summary")){
    if(!visibleNode(n))continue;
    const rect=n.getBoundingClientRect();
    check(rect.width>=24&&rect.height>=24,"target size "+(n.id||n.tagName)+" "+c.width+" "+v+"/"+d);
    check(rect.left>=-1&&rect.right<=w+1,"control clipped "+(n.id||n.tagName)+" "+c.width+" "+v+"/"+d);
   }
  }
  layoutEvidence.push({width:c.width,height:c.height,scale:c.scale,theme:c.theme,compact:c.compact,scenes:cases.length});
 }
 // Check actual focus navigation on the live DOM (native click/keyboard semantics).
 navigate("settings");click("settings-appearance");
 check(document.activeElement===$("appearance-panel").querySelector("summary"),"category focus");
 click("settings-back");check(document.activeElement===$("settings-appearance"),"category return focus");
 navigate("sessions");
 const skip=document.querySelector(".skip-link");skip.focus();check(document.activeElement===skip,"skip link focus");skip.click();
 check(document.activeElement===$("workspace-content"),"skip link destination focus");
 document.documentElement.dataset.layout=JSON.stringify(layoutEvidence);
 iframe.remove();
  const unchangedRow=$("chats").querySelector('[data-focus-key="choose:'+key+'"]').closest(".chat-row");
  const renamedRow=$("chats").querySelector('[data-focus-key="choose:chatgpt:'+B+'"]').closest(".chat-row");
  tabs.get(2).title="Beta renamed";chrome.tabs.onUpdated.emit(2,{title:"Beta renamed"},tabs.get(2));
  check($("overview-active").textContent==="Bilinmiyor"&&$("overview-attention").textContent==="Bilinmiyor"&&$("chat-count").textContent==="(Bilinmiyor)"&&!$("session-record-note").hidden,"queued refresh invalidates overview and total immediately");await until(()=>$("chats").textContent.includes("Beta renamed")&&!$("start").disabled,"event title update");
  check($("chats").querySelector('[data-focus-key="choose:'+key+'"]').closest(".chat-row")===unchangedRow,"unchanged row survives metadata refresh");
  check(!renamedRow.isConnected,"changed row does not retain stale content");
 tabs.delete(2);chrome.tabs.onRemoved.emit(2);await until(()=>$("chats").querySelectorAll(".chat-row").length===2&&!$("start").disabled,"event closed tab");
 // Two independent UI instances sharing the synthetic authoritative backend.
 const peer=document.createElement("iframe");peer.style.cssText="width:320px;height:900px;position:absolute;left:-12000px;border:0";document.body.append(peer);
 try{
  const source=(await (await fetch("/src/ui/popup.html")).text()).replace('href="popup.css"','href="/src/ui/popup.css"').replace('<script type="module" src="popup.js"></script>',"");
  peer.srcdoc=source;
  await until(()=>peer.contentDocument?.readyState==="complete"&&peer.contentDocument.getElementById("start"),"peer document ready");
  const pd=peer.contentDocument,pw=peer.contentWindow,pe=id=>pd.getElementById(id);
  pw.chrome.runtime={sendMessage:m=>handler(m,sender),getURL:p=>"chrome-extension://fixture/"+p};
  pw.chrome.windows={async getCurrent(){return {id:7}}};
  pw.chrome.tabs={onUpdated:event(),onRemoved:event(),onReplaced:event()};
  pw.chrome.permissions={onRemoved:event(),onAdded:event()};
  pw.confirm=()=>true;
  let peerCopied=null;Object.defineProperty(pw.navigator,"clipboard",{configurable:true,value:{async writeText(text){peerCopied=text}}});
  const script=pd.createElement("script");script.type="module";script.src="/src/ui/popup.js";pd.body.append(script);
  await until(()=>!pe("start").disabled&&pe("preview").value.length>0&&pe("target-heading").textContent==="Alpha","peer initialized");
  click("start");await until(()=>!$("copy").disabled,"first view ready");
  pe("refresh").click();await until(()=>!pe("copy").disabled,"peer observes same session");
  check(pw.innerWidth===320&&pe("sessions-view").dataset.detail!=="true"&&pw.getComputedStyle(pe("target-panel")).display==="none","narrow peer list initial");
  begin();actions++;[...pe("chats").querySelectorAll("button")].find(x=>x.dataset.focusKey==="choose:"+key).click();
  await until(()=>pe("sessions-view").dataset.detail==="true"&&!pe("copy").disabled&&pe("target-heading").textContent==="Alpha","narrow detail opens");
  actions++;pe("copy").click();await until(()=>peerCopied!==null&&!pe("refresh").disabled,"narrow copy complete");
  check(peerCopied==="  Türkçe 😀\r\nSatır\n"&&db["ol.settings"].data.checkpoints[key].count===0,"narrow exact clipboard and zero delivery");record("listDetailCopy",2);
  pe("emergency").click();await until(()=>pe("stop-state").dataset.state==="verified"&&!pe("refresh").disabled,"peer stop acknowledged");
  check(db["ol.settings"].data.checkpoints[key].session.phase==="STOPPED","peer stop authoritative");
  check(!$("copy").disabled,"stale first view retained for regression");
  copied="unchanged clipboard sentinel";click("copy");
  await until(()=>!$("refresh").disabled&&["INVALID_TRANSITION","SESSION_HALTED"].includes($("error-code").textContent),"stale copy rejected");
  check(copied==="unchanged clipboard sentinel","stale view cannot copy after peer stop");
  chrome.tabs.onUpdated.emit(1,{title:"Alpha"},tabs.get(1));
  await until(()=>$("copy").disabled&&!$("start").disabled,"first view reconciles peer stop");
  document.documentElement.dataset.peer="PASS";
 }finally{peer.remove()}
 click("start");await until(()=>!$("copy").disabled,"R07 second ready");$("rollover-safe").checked=true;$("rollover-safe").dispatchEvent(new Event("change"));click("rollover-begin");await until(()=>!$("handoff-panel").hidden&&!$("handoff-cancel").disabled,"R07 second pending");
 allowed=false;chrome.permissions.onRemoved.emit({origins:["https://chatgpt.com/*"]});await until(()=>$("target-panel").hidden&&!$("builder-save").disabled,"permission loss");check(!$("error").hidden,"permission error");
 check($("library-command").options.length>=10,"library independent of tabs");
 check(!$("handoff-panel").hidden&&$("handoff-commit").disabled&&!$("handoff-cancel").disabled,"R07 local cancel available on permission loss");
 click("handoff-cancel");await until(()=>$("handoff-panel").hidden&&db["ol.settings"].data.checkpoints[key].session.phase==="STOPPED","R07 offline cancel");
 // Enable the experimental capability only for this final user-driven UI scenario.
 allowed=true;
 let liveMs=0,obs=0,attempts=0;
 const origin="https://chatgpt.com",path="/c/"+A,docId="confirmed-document";
 const sample=(role,turn,user,match,generating,ready)=>({status:"OK",role,turn,user,match,generating,ready,draft:"empty"});
 const live=createLiveSend({confirmedEnabled:confirmedGate.enabled,adapter,permissions:{async contains(){return scriptGranted}},sessions,extensionId:"fixture",delay:async n=>{liveMs+=n},clock:{monotonic:()=>liveMs,wall:()=>10000+liveMs},execute:async config=>{
  const [expected,action,text,baseline,operationId]=config.args;
  check(expected.origin===origin&&expected.path===path,"confirmed exact route");
  let payload;
  if(action==="sample")payload=sample("assistant","old-assistant","old-user",false,false,true);
  else if(action==="submit"){
   check(text===db["ol.settings"].data.checkpoints[key].session.text&&baseline==="old-assistant","confirmed exact immutable prompt");
   const sender={id:"fixture",frameId:0,documentId:docId,origin,url:origin+path,tab:{id:1}};
   check((await live.authorize({version:1,type:"live.authorize",operationId},sender)).ok,"confirmed grant");
   check((await live.authorize({version:1,type:"live.commit",operationId},sender)).ok,"confirmed commit");
   attempts++;payload={status:"ATTEMPTED"};
  }else if(action==="cleanup")payload={status:"CLEANED"};
  else{obs++;payload=obs===1?sample("user","new-user","new-user",true,false,false):sample("assistant","new-assistant","new-user",true,obs===2,obs>2)}
  return [{frameId:0,documentId:docId,result:payload}];
 }});
 Object.assign(targets,createChatTargets({adapter,store,sessions,library,protection,manualRollover:true,liveSend:live,confirmedEnabled:confirmedGate.enabled}));
 navigate("settings");click("settings-feature");$("confirmed-feature").checked=true;$("confirmed-feature").dispatchEvent(new Event("change"));await until(()=>db["ol.features.confirmed.v1"]?.confirmed===true&&!$("confirmed-feature").disabled,"explicit confirmed preference");navigate("sessions");
 click("refresh");await until(()=>$("target-heading").textContent==="Alpha"&&!$("session-mode").disabled&&!$("session-mode").querySelector('option[value="confirm"]').disabled,"confirmed mode available");
 $("rollover-enabled").checked=false;$("rollover-enabled").dispatchEvent(new Event("change"));await until(()=>!$("start").disabled&&!db["ol.settings"].data.chats[key].settings.rollover.enabled,"confirmed no rollover");
 change("session-mode","confirm");await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.mode==="confirm","confirmed settings");
 change("turn-limit","1");await until(()=>!$("start").disabled&&db["ol.settings"].data.chats[key].settings.turnLimit===1,"confirmed target");
 click("start");await until(()=>!$("live-send-panel").hidden&&!$("live-send").disabled,"confirmed armed");
 check($("copy").disabled&&attempts===0,"confirmed start is not send");
 click("live-send");await until(()=>db["ol.settings"].data.checkpoints[key].session.phase==="COMPLETE","confirmed result completed");
 await until(()=>!$("refresh").disabled,"confirmed UI ready");click("refresh");
 await until(()=>$("live-send").disabled&&db["ol.settings"].data.checkpoints[key].count===1,"confirmed exactly once");
 check(attempts===1,"confirmed one approved send");
 document.documentElement.dataset.ux=JSON.stringify(ux);
 result.textContent="PASS";
}catch(e){result.textContent="FAIL: "+e.message}
