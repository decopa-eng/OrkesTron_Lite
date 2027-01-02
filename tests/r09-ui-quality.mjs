import {createServer} from "node:http";
import {readFile,mkdtemp,rm,readdir,mkdir,writeFile} from "node:fs/promises";
import {resolve,join,extname} from "node:path";
import {tmpdir} from "node:os";
import {spawn,execFileSync} from "node:child_process";
import {performance} from "node:perf_hooks";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";

const root=process.cwd(),baseline=resolve(process.argv[2]??".r09-baseline");
const BASE="45469ecce8acacebbff940fa1d98a665b3ecf054";
assert.equal(execFileSync("git",["-C",baseline,"rev-parse","HEAD"],{encoding:"utf8"}).trim(),BASE);
const files=async dir=>["manifest.json","package.json",...(await readdir(join(dir,"src"),{recursive:true,withFileTypes:true})).filter(x=>x.isFile()).map(x=>join(x.parentPath,x.name).slice(dir.length+1))].filter(x=>!x.startsWith("src/ui/")).sort();
const expected=await files(baseline),actual=await files(root);
assert.deepEqual(actual,expected,"R09 non-UI production inventory changed");
// R09 UI-only proof is historical. Subsequent AUD-02 changes are separately
// enumerated and content-pinned; any unreviewed non-UI drift still fails.
const auditChanges=new Map([
 ["src/background.js","d48699e02dfecf3db373b07dc3919f267fa4d63af874cc7c195f3dbf89fbff53"],
 ["src/services/messaging.js","474771ac2b3e3034a5e67689d031e3ddef8c8345d2c2c24ad17b3aa13f6bb82a"],
 ["src/services/worker-boundary.js","3a253e94f245cee2123fab1e8acf56093132c8569c0173ce93ef851b758bfeaf"],
 ["src/services/feature-gate.js","2efd31520126791ea79b3b6419926a9c8d4a80d8dc82fe3532353e840c0e60b1"],
 ["src/services/protection.js","30ddc2fdac88c9e26a061f646f2a30aacb8b56fedc119dde09dc19574b40a182"],
 ["src/services/browser-status.js","c5dfb6d641d9874515b94cb0dd5b35f5a98218c3f47cffdc52f9b11995fee957"],
 ["src/services/local-scheduler.js","f35300921ad8580bb17a7622be409e1ec7c454167823d60cb9e36840cb537b0b"],
 ["src/services/diagnostics.js","4c1a57af5297c36292b8a8c2b7dd0ce10256ccb12e68260715a7de1ed885a6b8"],
 ["src/adapters/chatgpt/tabs.js","5bf503448dc6381dc5aaa9c596cb3d53604b437ea8992b7912bfb34d62cf2e39"],
 ["src/services/chat-targets.js","c6ad15ddc11eed5d9d488ead1885250f5313d95feedaf5a02a0824502aaf0701"],
 ["src/services/sessions.js","1df7a013a250fbf67cd5d4d138c3ac6932e5e6b34b0cdb0a85b06e7940d2aa07"],
 ["src/services/command-library.js","1b6f61b79041a15845cd02d40cc4491872a4e027b963c1e33741b7aadc57b6e8"],
 ["src/core/session-clock.js","bceb17131cf3e0d03206a98367c2e9bef385c9828c149350795e4ac3dfe69216"],
 ["src/core/session-record.js","df0712f0e8d38c4a47c3397d9b12f0740d6ced5183e70028d55ba58e05a0d3d2"],
 ["src/core/settings-schema.js","4d31dc1616af9b929e6eefb0e4293ac17862df44e59c4cd649e32f9c94378b2e"],
 ["src/core/rollover-transfer.js","3b8a071da0d9adc2623f55a44ee1c0bcbd95a5aa87223801c47a979d42b871f7"],
 ["src/prompts/builder.js","142a685097c1d8e046ed6ae0bc6769078a7f318de99fa89e2da1bdcfb6d39f00"],
 ["src/services/settings-store.js","62a8b6e7aec1685838267e621f97b3164f30f5bb3b2bde575c48468277140dc2"]
]);
const changed=[];
for(const p of expected){
 const before=await readFile(join(baseline,p)),after=await readFile(join(root,p));
 if(before.equals(after))continue;
 assert.equal(createHash("sha256").update(after).digest("hex"),auditChanges.get(p),"unreviewed protected source drift: "+p);
 changed.push(p);
}
assert.deepEqual(changed.sort(),[...auditChanges.keys()].sort(),"AUD-02 scope");
console.log("R09_SCOPE "+JSON.stringify({baseline:BASE,unchangedProtectedFiles:expected.length-changed.length,auditChangedFiles:changed,manifest:true,package:true}));

// R10 uses the same fixture and runner as R09 but a separate pinned baseline.
// R09 scope checks above always run, and the ordinary R09 invocation is unchanged.
const R10_BASE="3ea6d609195bb06466d06af17c5ec736aec7e1f0";
const matched=process.argv[3]!==undefined,perfBaseline=matched?resolve(process.argv[3]):baseline;
if(matched)assert.equal(execFileSync("git",["-C",perfBaseline,"rev-parse","HEAD"],{encoding:"utf8"}).trim(),R10_BASE);
const profile=await mkdtemp(join(tmpdir(),"ol-r09-quality-"));
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://localhost"),path=u.pathname;
  if(path==="/fixture"){
   const old=u.searchParams.get("baseline")==="1",prefix=old?"/baseline":"";
   const html=(await readFile(join(old?perfBaseline:root,"src/ui/popup.html"),"utf8")).replace('href="popup.css"','href="'+prefix+'/src/ui/popup.css"').replace('src="popup.js"','src="/tests/fixtures/ui-browser.js"');
   res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end(html);return;
  }
  if(!/^\/(?:baseline\/)?src\/[a-zA-Z0-9_./-]+$/.test(path)&&path!=="/tests/fixtures/ui-browser.js"||path.includes("..")){res.writeHead(404);res.end();return}
  const old=path.startsWith("/baseline/"),file=resolve(old?perfBaseline:root,"."+(old?path.slice(9):path));
  res.writeHead(200,{"Content-Type":extname(file)===".css"?"text/css":"text/javascript; charset=utf-8"});
  res.end(await readFile(file));
 }catch{res.writeHead(404);res.end()}
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let browser,browserClient;
function cdp(url){
 const socket=new WebSocket(url);let serial=0;const pending=new Map();
 socket.addEventListener("message",event=>{const m=JSON.parse(event.data),p=pending.get(m.id);if(!p)return;clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)});
 socket.addEventListener("close",()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error("CDP disconnected"))}pending.clear()});
 const ready=new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true})});
 return {ready,call(method,params={}){return new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout: "+method))},90000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}))})},close(){socket.close()}};
}
function stats(xs){
 const a=[...xs].sort((x,y)=>x-y),round=x=>Number(x.toFixed(2));
 return {median:round(a[Math.floor(a.length/2)]),p95:round(a[Math.ceil(a.length*.95)-1]),samples:a.length};
}
// Browser-process CPU time and aggregate RSS, not a native Edge extension measurement.
// RSS counts shared pages in each process; compare like-for-like on this Linux runner.
async function resources(){
 const {processInfo}=await browserClient.call("SystemInfo.getProcessInfo");
 assert.ok(processInfo.length>0,"Chromium process inventory");
 const entries=await Promise.all(processInfo.map(async p=>{
  const status=await readFile("/proc/"+p.id+"/status","utf8").catch(()=>null);
  const rss=status?.match(/^VmRSS:\s+(\d+) kB$/m);
  return {pid:p.id,type:p.type,cpuSeconds:p.cpuTime,rssBytes:rss?Number(rss[1])*1024:null};
 }));
 return {at:performance.now(),entries};
}
function resourceDelta(a,b){
 const stable=a.entries.length===b.entries.length&&a.entries.every(p=>b.entries.some(q=>q.pid===p.pid));
 const complete=[a,b].every(s=>s.entries.every(p=>Number.isFinite(p.cpuSeconds)&&Number.isFinite(p.rssBytes)));
 const elapsedMs=b.at-a.at;
 const rss=s=>s.entries.reduce((sum,p)=>sum+p.rssBytes,0);
 const cpu=s=>s.entries.reduce((sum,p)=>sum+p.cpuSeconds,0);
 const cpuMs=stable&&complete?(cpu(b)-cpu(a))*1000:null;
 const valid=complete&&stable&&cpuMs>=0&&elapsedMs>0;
 const processes=b.entries.map(p=>{const previous=a.entries.find(q=>q.pid===p.pid);return {pid:p.pid,type:p.type,cpuMs:previous?Math.round((p.cpuSeconds-previous.cpuSeconds)*1000):null,rssBytes:p.rssBytes}});
 const exited=a.entries.filter(p=>!b.entries.some(q=>q.pid===p.pid)).map(({pid,type})=>({pid,type}));
 return {valid,stable,complete,elapsedMs,cpuMs:valid?cpuMs:null,cpuOneCorePercent:valid?cpuMs/elapsedMs*100:null,rssBeforeBytes:complete?rss(a):null,rssAfterBytes:complete?rss(b):null,processesBefore:a.entries.length,processesAfter:b.entries.length,processes,exited};
}

// Fresh single-tab process tree for each matched warm workload.
async function isolatedWarm(address,n,old){
 const isolatedProfile=await mkdtemp(join(tmpdir(),"ol-r10-warm-"));
 let child,client,resourceClient;
 try{
  child=spawn(process.env.CHROME_BIN||"google-chrome",["--headless=new","--window-size=1000,900","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--disable-background-networking","--no-first-run","--no-default-browser-check","--remote-debugging-port=0","--user-data-dir="+isolatedProfile,"about:blank"],{stdio:["ignore","ignore","ignore"]});
  let port;
  for(let i=0;i<300&&!port;i++){try{port=(await readFile(join(isolatedProfile,"DevToolsActivePort"),"utf8")).split("\n")[0]}catch{}if(!port)await sleep(100);if(child.exitCode!==null)throw Error("isolated Chromium exited: "+child.exitCode)}
  assert.ok(port,"isolated Chromium debugging port unavailable");
  const debug="http://127.0.0.1:"+port;
  const version=await (await fetch(debug+"/json/version")).json();
  const targets=await (await fetch(debug+"/json/list")).json();
  const pages=targets.filter(t=>t.type==="page");
  assert.equal(pages.length,1,"isolated single page");
  client=cdp(pages[0].webSocketDebuggerUrl);await client.ready;
  resourceClient=cdp(version.webSocketDebuggerUrl);await resourceClient.ready;
  browserClient=resourceClient;
  await client.call("Page.enable");
  await client.call("Performance.enable");
  await client.call("Page.navigate",{url:address+"/fixture?records="+n+"&baseline="+Number(old)});
  let state;
  for(let i=0;i<200;i++){
   const v=await client.call("Runtime.evaluate",{expression:"({ready:!!window.r09Benchmark,error:window.r09BenchmarkError})",returnByValue:true});
   state=v.result.value;if(state?.error)throw Error(state.error);if(state?.ready)break;await sleep(50);
  }
  assert.ok(state?.ready,"isolated fixture not ready");
  await client.call("Page.bringToFront");
  // Fixed settling time, independent of observed CPU or results.
  await sleep(5000);
  const rendererMetrics=async()=>Object.fromEntries((await client.call("Performance.getMetrics")).metrics.filter(m=>["TaskDuration","ScriptDuration","LayoutDuration","RecalcStyleDuration"].includes(m.name)).map(m=>[m.name,m.value]));
  const before=await rendererMetrics(),idleStart=await resources();await sleep(3000);const idleEnd=await resources(),after=await rendererMetrics();
  const idle=resourceDelta(idleStart,idleEnd);
  idle.rendererMs=Object.fromEntries(Object.keys(before).map(k=>[k,Math.round((after[k]-before[k])*100000)/100]));
  // Retain the 3s gate; extend the same idle interval for a fixed 10s diagnostic.
  await sleep(7000);const extendedEnd=await resources(),extendedRenderer=await rendererMetrics();
  idle.extended=resourceDelta(idleStart,extendedEnd);
  idle.extended.rendererMs=Object.fromEntries(Object.keys(before).map(k=>[k,Math.round((extendedRenderer[k]-before[k])*100000)/100]));
  const v=await client.call("Runtime.evaluate",{expression:"window.r09Benchmark.measure(30,true)",awaitPromise:true,returnByValue:true});
  if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description??v.exceptionDetails.text);
  await client.call("Emulation.setDeviceMetricsOverride",{width:480,height:900,deviceScaleFactor:1,mobile:false});
  const nav=await client.call("Runtime.evaluate",{expression:"window.r09Benchmark.measureNavigation(30)",awaitPromise:true,returnByValue:true});
  if(nav.exceptionDetails)throw Error(nav.exceptionDetails.exception?.description??nav.exceptionDetails.text);
  return {warm:{...v.result.value,...nav.result.value},idle,active:resourceDelta(extendedEnd,await resources())};
 }finally{
  resourceClient?.close();client?.close();browserClient=null;
  if(child&&child.exitCode===null&&child.signalCode===null){const closed=new Promise(r=>child.once("close",r));child.kill("SIGTERM");await Promise.race([closed,sleep(1500)]);if(child.exitCode===null&&child.signalCode===null){child.kill("SIGKILL");await closed}}
  await rm(isolatedProfile,{recursive:true,force:true,maxRetries:3,retryDelay:100});
 }
}
try{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const address="http://127.0.0.1:"+server.address().port;
 browser=spawn(process.env.CHROME_BIN||"google-chrome",["--headless=new","--window-size=1000,900","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--disable-background-networking","--no-first-run","--no-default-browser-check","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:["ignore","ignore","ignore"]});
 let port;
 for(let i=0;i<100&&!port;i++){try{port=(await readFile(join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0]}catch{}if(!port)await sleep(100)}
 assert.ok(port,"Chromium debugging port unavailable");
 const debug="http://127.0.0.1:"+port;
 const version=await (await fetch(debug+"/json/version")).json();
 const evidence=[];
 const coldRows=[];
 const visualDir=join(root,"r09-visual");if(!matched)await mkdir(visualDir,{recursive:true});
 for(const n of [100,500]){
  const byVersion={baseline:{initial:[],warm:null},current:{initial:[],warm:null}};
  // Alternate pinned/current for cold starts to reduce order bias.
  for(let i=0;i<5;i++)for(const old of (i%2?[false,true]:[true,false])){
   const label=old?"baseline":"current",url=address+"/fixture?records="+n+"&baseline="+Number(old);
   const target=await (await fetch(debug+"/json/new?"+encodeURIComponent("about:blank"),{method:"PUT"})).json();
   const client=cdp(target.webSocketDebuggerUrl);await client.ready;
   try{
    await client.call("Page.enable");
    await client.call("Page.navigate",{url});
    let state;
    for(let retry=0;retry<200;retry++){
     const v=await client.call("Runtime.evaluate",{expression:"({ready:!!window.r09Benchmark,error:window.r09BenchmarkError,initial:window.r09Benchmark?.initialMs})",returnByValue:true});
     state=v.result.value;if(state?.error)throw Error(label+": "+state.error);
     if(state?.ready)break;await sleep(50);
    }
    assert.ok(state?.ready,label+" fixture not ready");byVersion[label].initial.push(state.initial);
    if(i===4&&!matched){
     const v=await client.call("Runtime.evaluate",{expression:"window.r09Benchmark.measure(30)",awaitPromise:true,returnByValue:true});
     if(v.exceptionDetails)throw Error(label+" benchmark: "+(v.exceptionDetails.exception?.description??v.exceptionDetails.text));
     byVersion[label].warm=v.result.value;
    }
   }finally{client.close();await fetch(debug+"/json/close/"+target.id)}
  }
  coldRows.push({n,byVersion});
 }
 if(matched){
  const closed=new Promise(r=>browser.once("close",r));browser.kill("SIGTERM");await Promise.race([closed,sleep(1500)]);
  if(browser.exitCode===null&&browser.signalCode===null){browser.kill("SIGKILL");await closed}browser=null;
 }
 for(const {n,byVersion} of coldRows){
  if(matched)for(const old of (n===100?[true,false]:[false,true])){
   const label=old?"baseline":"current";Object.assign(byVersion[label],await isolatedWarm(address,n,old));
  }
  const row={records:n};
  for(const [k,v] of Object.entries(byVersion))row[k]={initial:stats(v.initial),...Object.fromEntries(Object.entries(v.warm).map(([name,xs])=>[name,stats(xs)]))};
  const review=[];
  if(matched){
   if(row.current.initial.median>row.baseline.initial.median*1.15)review.push("initial");
   for(const name of ["search","clearSearch","selection","eventRefresh","detail","nav"]){
    assert.equal(row.baseline[name].samples,30);assert.equal(row.current[name].samples,30);
    if(row.current[name].p95>Math.max(row.baseline[name].p95*1.10,row.baseline[name].p95+5))review.push(name);
   }
   for(const label of ["baseline","current"]){
    assert.equal(row[label].initial.samples,5);
    row[label].idle=byVersion[label].idle;row[label].active=byVersion[label].active;
   }
   const a=row.baseline.idle,b=row.current.idle;
   if(!a.valid||!b.valid||!row.baseline.active.valid||!row.current.active.valid)review.push("resource-sample-invalid");
   else{
    // Explicit noise floors: 0.5 percentage points of one CPU core and 8 MiB aggregate RSS.
    if(b.cpuOneCorePercent>a.cpuOneCorePercent*1.15&&b.cpuOneCorePercent-a.cpuOneCorePercent>0.5)review.push("idleCPU");
    if(b.rssAfterBytes>a.rssAfterBytes*1.15&&b.rssAfterBytes-a.rssAfterBytes>8*1024*1024)review.push("idleRAM");
   }
  }else{
   if(row.current.initial.median>row.baseline.initial.median*1.2)review.push("initial");
   for(const name of ["search","clearSearch","selection","eventRefresh"])if(row.current[name].p95>Math.max(100,row.baseline[name].p95*1.2))review.push(name);
  }
  row.review=review;evidence.push(row);
 }
 if(matched){
  const report={environment:process.platform+" "+process.arch+" Node "+process.version,browser:version.Browser,baseline:R10_BASE,source:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),clock:"real Chromium performance.now, same synthetic data and runner",resources:"Independent fresh single-tab Chromium per size/version; fixed 5000ms settle, idle 3000ms gate plus fixed 10000ms diagnostic, active 30 iterations per action; clear dispatch/layout diagnostic, aggregate RSS, per-process CDP CPU, renderer task metrics; not native Edge",noiseFloors:{cpuPercentagePoints:0.5,rssBytes:8*1024*1024},evidence};
  const dir=join(root,"r10-perf");await mkdir(dir,{recursive:true});await writeFile(join(dir,"REPORT.json"),JSON.stringify(report,null,2)+"\n");
  console.log("R10_UI_PERF "+JSON.stringify(report));
 }else{
 // One real Chromium page for targeted accessibility/media and screenshot evidence.
 const target=await (await fetch(debug+"/json/new?"+encodeURIComponent("about:blank"),{method:"PUT"})).json();
 const client=cdp(target.webSocketDebuggerUrl);await client.ready;
 try{
  await client.call("Page.enable");
  await client.call("Emulation.setDeviceMetricsOverride",{width:320,height:900,deviceScaleFactor:1,mobile:false});
  await client.call("Page.navigate",{url:address+"/fixture?records=100&baseline=0&surface=page"});
  const evaluate=async(expression)=>{
   const v=await client.call("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});
   if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description??v.exceptionDetails.text);
   return v.result.value;
  };
  let ready=false;
  for(let retry=0;retry<200;retry++){ready=await evaluate("!!window.r09Benchmark");if(ready)break;await sleep(50)}
  assert.ok(ready,"visual fixture ready");
  // Real Tab, not a programmatic .focus() substitute.
  await client.call("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
  await client.call("Input.dispatchKeyEvent",{type:"keyUp",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
  assert.equal(await evaluate("document.activeElement.classList.contains('skip-link')"),true,"first Tab reaches skip");
  await client.call("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  await client.call("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  assert.equal(await evaluate("document.activeElement.id"),"workspace-content","native skip target");
  assert.equal(await evaluate(`(()=>{const mark=document.querySelector(".orbit-mark"),r=mark?.getBoundingClientRect();return !!mark&&mark.getAttribute("aria-hidden")==="true"&&mark.getAttribute("focusable")==="false"&&r.width>=24&&r.height>=24})()`),true,"decorative ORBIT brand is visible without adding a focus target");
  const checks=[];
  for(const theme of ["light","dark"]){
   await client.call("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value:theme},{name:"forced-colors",value:"none"},{name:"prefers-reduced-motion",value:"no-preference"}]});
   const pairs=await evaluate(`(()=>{
    const el=document.documentElement;el.dataset.theme="system";
    const css=getComputedStyle(el);
    function lum(value){
     let hex=value.trim().replace(/^#/,"");if(/^[0-9a-f]{3}$/i.test(hex))hex=[...hex].map(c=>c+c).join("");if(!/^[0-9a-f]{6}$/i.test(hex))throw Error("non-hex token "+value);
     const rgb=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
     return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    }
    const original=[["--text","--canvas",4.5],["--text","--surface",4.5],["--muted","--surface",4.5],["--muted","--canvas",4.5],["--primary-text","--primary",4.5],["--link","--surface",4.5],["--link","--selected",4.5],["--text","--selected",4.5],["--danger","--surface",4.5],["--waiting","--surface",4.5],["--success","--surface",4.5],["--border","--surface",3],["--focus","--surface",3],["--focus","--canvas",3]];
    const orbit=["--text","--secondary","--muted","--link","--brand","--success","--waiting","--danger","--border","--focus"].flatMap(fg=>["--canvas","--surface","--raised","--selected","--input"].map(bg=>[fg,bg,["--border","--focus"].includes(fg)?3:4.5]));
    orbit.push(["--primary-text","--primary",4.5]);
    const pairs=[...new Map([...original,...orbit,["--primary-text","--primary-hover",4.5],["--primary-text","--primary-pressed",4.5]].map(p=>[p.slice(0,2).join("/"),p])).values()];
    return pairs.map(([fg,bg,min])=>{
      const a=lum(css.getPropertyValue(fg)),b=lum(css.getPropertyValue(bg));
      return {fg,bg,min,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
    });
   })()`);
   assert.ok(pairs.length>=53,"ORBIT semantic color matrix");
   const paint=await evaluate(`(()=>{
    const root=getComputedStyle(document.documentElement),nav=document.getElementById("nav-sessions"),refresh=document.getElementById("refresh"),icons=[...document.querySelectorAll(".orbit-icon")];
    const rgb=token=>{const h=root.getPropertyValue(token).trim().slice(1);return "rgb("+[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).join(", ")+")"};
    return {nav:getComputedStyle(nav).backgroundColor===rgb("--selected"),refresh:getComputedStyle(refresh).backgroundColor===rgb("--surface"),instant:[nav,refresh].every(b=>getComputedStyle(b).transitionDuration==="0s"),icons:icons.length,decorative:icons.every(i=>i.getAttribute("aria-hidden")==="true"&&i.getAttribute("focusable")==="false"),labels:[...document.querySelectorAll(".workspace-nav button,.settings-categories button")].every(b=>b.textContent.trim().length>0)};
   })()`);
   assert.deepEqual(paint,{nav:true,refresh:true,instant:true,icons:9,decorative:true,labels:true},theme+" actual control colors and local icon semantics");
   const navLayout=await evaluate(`(()=>{
    const buttons=[...document.querySelectorAll(".workspace-nav button")],rects=buttons.map(b=>b.getBoundingClientRect()),marks=buttons.map(b=>b.querySelector("svg").getBoundingClientRect()),labels=buttons.map(b=>b.querySelector("span").getBoundingClientRect());
    return {equalHeight:Math.max(...rects.map(r=>r.height))-Math.min(...rects.map(r=>r.height))<1,iconTop:Math.max(...marks.map(r=>r.top))-Math.min(...marks.map(r=>r.top))<1,stacked:marks.every((r,i)=>r.bottom<=labels[i].top+1),inside:labels.every((r,i)=>r.left>=rects[i].left-1&&r.right<=rects[i].right+1)};
   })()`);
   assert.deepEqual(navLayout,{equalHeight:true,iconTop:true,stacked:true,inside:true},theme+" narrow navigation visual alignment");
   for(const p of pairs)assert.ok(p.ratio>=p.min,theme+" contrast "+JSON.stringify(p));
   checks.push({theme,pairs:pairs.map(p=>({...p,ratio:Number(p.ratio.toFixed(2))}))});
   await evaluate("window.scrollTo(0,0);document.activeElement.blur();true");
   const shot=await client.call("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
   await writeFile(join(visualDir,"sessions-320-"+theme+".png"),Buffer.from(shot.data,"base64"));
  }
  await client.call("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"},{name:"prefers-reduced-motion",value:"reduce"}]});
  const media=await evaluate(`(()=>{
   const root=document.documentElement;root.dataset.theme="dark";
   const style=getComputedStyle(root),button=getComputedStyle(document.querySelector("#nav-sessions"));
   return {forced:matchMedia("(forced-colors: active)").matches,reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,canvas:style.getPropertyValue("--canvas").trim().toLowerCase(),focus:style.getPropertyValue("--focus").trim().toLowerCase(),outline:button.outlineStyle,overflow:root.scrollWidth>root.clientWidth+1};
  })()`);
  assert.equal(media.forced,true);assert.equal(media.reduced,true);assert.equal(media.canvas,"canvas");assert.equal(media.focus,"highlight");assert.equal(media.outline,"solid");assert.equal(media.overflow,false);
  await client.call("Emulation.setEmulatedMedia",{features:[]});
  const scrollStop=[];
  for(const [width,height,scale] of [[320,900,1],[320,440,2],[1200,900,1]]){
   await client.call("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
   await evaluate(`document.documentElement.style.setProperty("--font-scale",${JSON.stringify(String(scale))});window.scrollTo(0,0);true`);
   await sleep(80);
   const result=await evaluate(`(()=>{
    if(innerWidth>=768)document.getElementById("chats").scrollTop=100000;
    else window.scrollTo(0,document.documentElement.scrollHeight);
    const b=document.getElementById("emergency"),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    const heading=document.querySelector(".brand-copy h1"),word=heading.firstChild,range=document.createRange();range.setStart(word,0);range.setEnd(word,word.nodeValue.trimEnd().length);const wordRects=[...range.getClientRects()].filter(v=>v.width>0&&v.height>0),box=heading.getBoundingClientRect();
    return {scroll:innerWidth>=768?document.getElementById("chats").scrollTop:window.scrollY,visible:r.top>=0&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(x,y)),clearance:parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-clearance"))||0,brandWordLines:wordRects.length,brandWordFits:wordRects.every(v=>v.left>=box.left-1&&v.right<=box.right+1)};
   })()`);
   assert.ok(result.scroll>0&&result.visible&&result.clearance>=36,"stop reachable after scroll "+JSON.stringify({width,height,scale,result}));
   assert.equal(result.brandWordLines,1,"brand word must not split "+JSON.stringify({width,height,scale,result}));
   assert.equal(result.brandWordFits,true,"brand word must fit its heading "+JSON.stringify({width,height,scale,result}));
   scrollStop.push({width,height,scale,...result});
  }
  await evaluate("document.documentElement.style.setProperty('--font-scale','1');document.documentElement.dataset.theme='light';window.scrollTo(0,0);true");
  const wideShell=[];
  for(const width of [1200,1600]){
   await client.call("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
   await sleep(80);
   const shell=await evaluate(`(()=>{
    const root=document.documentElement,nav=document.querySelector(".workspace-nav"),work=document.querySelector(".workbench"),brand=document.querySelector(".brand-row"),stop=document.getElementById("emergency"),nr=nav.getBoundingClientRect(),wr=work.getBoundingClientRect(),br=brand.getBoundingClientRect();
    const buttons=[...nav.querySelectorAll("button")].map(b=>b.getBoundingClientRect());
    return {context:root.dataset.viewContext,leftRail:nr.right<=wr.left+1,vertical:buttons.every((r,i)=>!i||r.top>=buttons[i-1].bottom-1),headerAbove:br.bottom<=nr.top+1&&br.bottom<=wr.top+1,stop:stop.getBoundingClientRect().width>=36&&!stop.disabled,overflow:root.scrollWidth>root.clientWidth+1,alternatives:!document.getElementById("open-panel").hidden&&document.getElementById("open-page").hidden};
   })()`);
   assert.deepEqual(shell,{context:"page",leftRail:true,vertical:true,headerAbove:true,stop:true,overflow:false,alternatives:true},"wide standalone shell "+width);
   const group=await evaluate(`(()=>{
    const box=document.querySelector(".work-context"),nodes=["mode","protection-status","window-tools"].map(id=>document.getElementById(id)),r=box.getBoundingClientRect();
    return nodes.every(n=>{const q=n.getBoundingClientRect();return q.width>0&&q.height>0&&q.left>=r.left&&q.right<=r.right+1&&q.top>=r.top&&q.bottom<=r.bottom+1});
   })()`);
   assert.equal(group,true,"wide status group contains all existing notices and view control");
   wideShell.push({width,...shell,statusGroup:group});
  }
  await client.call("Emulation.setDeviceMetricsOverride",{width:1200,height:900,deviceScaleFactor:1,mobile:false});
  await sleep(80);
  const listAccess=await evaluate(`(()=>{
   const l=document.getElementById("chats"),b=[...l.querySelectorAll('[data-focus-key^="choose:"]')].at(-1);
   l.scrollTop=l.scrollHeight;
   const r=b.getBoundingClientRect(),lr=l.getBoundingClientRect();
   const visible=r.top>=lr.top&&r.bottom<=lr.bottom+1;
   b.click();return {visible,scroll:l.scrollTop,limited:l.scrollHeight>l.clientHeight};
  })()`);
  assert.ok(listAccess.visible&&listAccess.scroll>0&&listAccess.limited,"wide list last row accessible");
  let detailReady=false;
  for(let i=0;i<100;i++){detailReady=await evaluate("document.getElementById('target-heading').textContent.includes('0100')&&!document.getElementById('start').disabled");if(detailReady)break;await sleep(30)}
  assert.ok(detailReady,"last list row opens correct detail");
  const detailVisible=await evaluate(`(()=>{const h=document.getElementById("target-heading").getBoundingClientRect(),top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-clearance"))||0;return h.top>=top-1&&h.bottom<=innerHeight})()`);
  assert.equal(detailVisible,true,"wide selected detail visible");
  await evaluate("document.getElementById('chats').scrollTop=0;window.scrollTo(0,0);true");
  let libraryWide,builderWide,settingsWide;
  for(const [id,name] of [["nav-sessions","sessions"],["nav-commands","commands"],["nav-settings","settings"]]){
   await evaluate(`document.getElementById(${JSON.stringify(id)}).click();window.scrollTo(0,0);true`);
   if(name==="commands"){
    libraryWide=await evaluate(`(()=>{const l=document.querySelector(".library-browser").getBoundingClientRect(),r=document.querySelector(".library-editor").getBoundingClientRect(),root=document.documentElement;return {sideBySide:l.width>0&&r.width>0&&l.right<=r.left+1&&Math.abs(l.top-r.top)<2,overflow:root.scrollWidth>root.clientWidth+1,nativeSelect:document.getElementById("library-command").tagName==="SELECT",oneEditor:document.querySelectorAll("#command-text").length===1}})()`);
    assert.deepEqual(libraryWide,{sideBySide:true,overflow:false,nativeSelect:true,oneEditor:true},"wide command workspace");
   }
   if(name==="settings"){
    settingsWide=await evaluate(`(()=>{const r=[...document.querySelectorAll(".settings-categories button")].map(b=>b.getBoundingClientRect()),root=document.documentElement;return {count:r.length,twoColumns:r.length===6&&r[0].right<=r[1].left+1&&Math.abs(r[0].top-r[1].top)<1&&r[2].top>=r[0].bottom,targets:r.every(q=>q.width>=24&&q.height>=24),overflow:root.scrollWidth>root.clientWidth+1}})()`);
    assert.deepEqual(settingsWide,{count:6,twoColumns:true,targets:true,overflow:false},"wide settings categories");
   }
   const shot=await client.call("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
   await writeFile(join(visualDir,name+"-1200-light.png"),Buffer.from(shot.data,"base64"));
   if(name==="commands"){
    await evaluate('document.getElementById("nav-builder").click();true');
    builderWide=await evaluate(`(()=>{const l=document.querySelector(".builder-config").getBoundingClientRect(),r=document.querySelector(".builder-preview").getBoundingClientRect(),root=document.documentElement;return {sideBySide:l.width>0&&r.width>0&&l.right<=r.left+1&&Math.abs(l.top-r.top)<2,overflow:root.scrollWidth>root.clientWidth+1,readonly:document.getElementById("builder-output").readOnly,onePreview:document.querySelectorAll("#builder-output").length===1}})()`);
    assert.deepEqual(builderWide,{sideBySide:true,overflow:false,readonly:true,onePreview:true},"wide builder workspace");
    const builderShot=await client.call("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
    await writeFile(join(visualDir,"builder-1200-light.png"),Buffer.from(builderShot.data,"base64"));
    await evaluate('document.getElementById("nav-library").click();true');
   }
  }
  // Reproduce the missing intrinsic sizing input at the reported ~65px
  // viewport; the real browser toolbar autosizer is not emulated by CDP.
  await client.call("Emulation.setDeviceMetricsOverride",{width:65,height:600,deviceScaleFactor:1,mobile:false});
  await client.call("Page.navigate",{url:address+"/fixture?records=100&surface=popup"});
  let popupReady=false;
  for(let i=0;i<200;i++){popupReady=await evaluate("!!window.r09Benchmark");if(popupReady)break;await sleep(50)}
  assert.ok(popupReady,"popup context fixture ready");
  const intrinsic=await evaluate(`(()=>({surface:document.documentElement.dataset.surface,width:document.documentElement.getBoundingClientRect().width,body:document.body.getBoundingClientRect().width}))()`);
  assert.equal(intrinsic.surface,"popup");assert.equal(intrinsic.body,400);assert.ok(intrinsic.width<=65,"root remains viewport sized");
  assert.equal(await evaluate(`!document.getElementById("open-panel").hidden&&!document.getElementById("open-page").hidden`),true,"popup offers both alternative views");
  const popupLayouts=[];
  for(const [width,scale] of [[415,1],[420,1],[420,2]]){
   await client.call("Emulation.setDeviceMetricsOverride",{width,height:600,deviceScaleFactor:1,mobile:false});
   await evaluate(`document.documentElement.style.setProperty("--font-scale",${JSON.stringify(String(scale))});true`);
   const p=await evaluate(`(()=>{const root=document.documentElement,b=document.getElementById("emergency"),r=b.getBoundingClientRect();return {width:root.clientWidth,overflow:root.scrollWidth>root.clientWidth+1,stopWidth:r.width,stopHeight:r.height}})()`);
   assert.ok(!p.overflow&&p.stopWidth>=36&&p.stopHeight>=36,"popup viewport "+JSON.stringify({scale,p}));
   popupLayouts.push({outerWidth:width,scale,...p});
  }
  await evaluate("document.documentElement.style.setProperty('--font-scale','1');window.scrollTo(0,0);true");
  const popupShot=await client.call("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
  await writeFile(join(visualDir,"toolbar-popup-420.png"),Buffer.from(popupShot.data,"base64"));
  await client.call("Emulation.setDeviceMetricsOverride",{width:320,height:900,deviceScaleFactor:1,mobile:false});
  await client.call("Page.navigate",{url:address+"/fixture?records=100"});
  let responsiveReady=false;
  for(let i=0;i<200;i++){responsiveReady=await evaluate("!!window.r09Benchmark");if(responsiveReady)break;await sleep(50)}
  assert.ok(responsiveReady,"responsive context fixture ready");
  const responsive=await evaluate(`(()=>{const root=document.documentElement;return {surface:root.dataset.surface,viewport:innerWidth,width:root.clientWidth,body:document.body.getBoundingClientRect().width,gutter:innerWidth-root.clientWidth,overflow:root.scrollWidth>root.clientWidth+1}})()`);
  assert.equal(responsive.surface,"responsive");assert.equal(responsive.viewport,320);
  assert.ok(responsive.width>0&&responsive.width<=responsive.viewport,"responsive client width");
  assert.ok(Math.abs(responsive.body-responsive.width)<=1,"responsive body fills available client width");
  assert.equal(responsive.overflow,false,"responsive viewport has no horizontal overflow");
  assert.equal(await evaluate(`document.documentElement.dataset.viewContext==="embedded"&&document.getElementById("open-panel").hidden&&!document.getElementById("open-page").hidden`),true,"embedded sidebar has only standalone alternative");
  // Capture the actual embedded context separately from a narrow standalone tab.
  const statusContext=await evaluate(`(()=>{
   const panel=document.querySelector(".work-context"),mode=document.getElementById("mode"),protection=document.getElementById("protection-status"),tools=document.getElementById("window-tools"),r=panel.getBoundingClientRect();
   const inside=el=>{const q=el.getBoundingClientRect();return q.width>0&&q.height>0&&q.left>=r.left&&q.right<=r.right+1&&q.top>=r.top&&q.bottom<=r.bottom+1};
   return {mode:inside(mode)&&mode.textContent.trim().length>0,protection:inside(protection)&&protection.getAttribute("role")==="status"&&protection.textContent.trim().length>0,tools:inside(tools),height:r.height,context:document.documentElement.dataset.viewContext};
  })()`);
  assert.ok(statusContext.mode&&statusContext.protection&&statusContext.tools&&statusContext.context==="embedded","compact context retains mode, protection and alternative action "+JSON.stringify(statusContext));
  await evaluate("document.documentElement.dataset.theme='dark';window.scrollTo(0,0);true");
  const embeddedShot=await client.call("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
  await writeFile(join(visualDir,"sidebar-320-dark.png"),Buffer.from(embeddedShot.data,"base64"));
  // Real localized UI through the existing preference action.
  await evaluate(`(()=>{document.getElementById("nav-settings").click();document.getElementById("settings-appearance").click();const l=document.getElementById("language");l.value="en";l.dispatchEvent(new Event("change",{bubbles:true}));return true})()`);
  let englishReady=false;
  for(let i=0;i<150;i++){englishReady=await evaluate('document.documentElement.lang==="en"&&!document.getElementById("refresh").disabled&&document.getElementById("emergency").textContent==="Stop all"');if(englishReady)break;await sleep(50)}
  assert.ok(englishReady,"English UI through normal language preference");
  await evaluate('document.getElementById("settings-back").click();true');
  const englishReflow=[];
  for(const [width,height,scale] of [[320,440,2],[420,600,1]]){
   await client.call("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
   await evaluate(`document.documentElement.style.setProperty("--font-scale",${JSON.stringify(String(scale))});true`);
   for(const [nav,sub,view] of [["nav-sessions",null,"sessions-view"],["nav-commands","nav-library","commands-panel"],["nav-commands","nav-builder","builder-panel"],["nav-settings",null,"settings-index"],["nav-settings","settings-backup","backup-panel"]]){
    await evaluate(`(()=>{document.getElementById(${JSON.stringify(nav)}).click();const sub=${JSON.stringify(sub)};if(sub)document.getElementById(sub).click();window.scrollTo(0,0);return true})()`);
    await sleep(80);
    const state=await evaluate(`(()=>{
     const root=document.documentElement,view=document.getElementById(${JSON.stringify(view)}),stop=document.getElementById("emergency").getBoundingClientRect();
     const controls=[...view.querySelectorAll("button,input,select,textarea,summary")].filter(n=>n.getClientRects().length);
     const labels=[...document.querySelectorAll(".workspace-nav button span,.command-nav button")].filter(n=>n.getClientRects().length);
     const wordsFit=labels.length>=3&&labels.every(n=>{const r=document.createRange();r.selectNodeContents(n);const fragments=[...r.getClientRects()].filter(q=>q.width>0&&q.height>0),b=n.getBoundingClientRect();return fragments.length>0&&new Set(fragments.map(q=>Math.round(q.top))).size===1&&fragments.every(q=>q.left>=b.left-1&&q.right<=b.right+1)});
     return {lang:root.lang,visible:view.getClientRects().length>0,overflow:root.scrollWidth>root.clientWidth+1,targets:controls.length>0&&controls.every(n=>{const r=n.getBoundingClientRect();return r.width>=24&&r.height>=24&&r.left>=-1&&r.right<=root.clientWidth+1}),stop:stop.width>=36&&stop.height>=36,wordsFit};
    })()`);
    assert.deepEqual(state,{lang:"en",visible:true,overflow:false,targets:true,stop:true,wordsFit:true},"English reflow "+JSON.stringify({width,height,scale,view}));
    englishReflow.push({width,height,scale,view,...state});
    if(width===320&&view==="builder-panel"){const shot=await client.call("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});await writeFile(join(visualDir,"builder-320-en-200.png"),Buffer.from(shot.data,"base64"))}
   }
   await evaluate('document.getElementById("settings-back").click();true');
  }
  const report={keyboard:"native Tab/Enter skip PASS",media,contrast:checks,scrollStop,wideListDetail:"PASS",wideShell,libraryWide,builderWide,settingsWide,statusContext,englishReflow,popupSizing:{intrinsic,popupLayouts,responsive,nativeEdge:"NOT_TESTED"},screenshots:9};
  await writeFile(join(visualDir,"REPORT.json"),JSON.stringify(report,null,2)+"\n");
  console.log("R09_A11Y "+JSON.stringify(report));
 }finally{client.close();await fetch(debug+"/json/close/"+target.id)}
 console.log("R09_UI_PERF "+JSON.stringify({environment:process.platform+" "+process.arch+" Node "+process.version,browser:version.Browser,baseline:BASE,clock:"real Chromium performance.now; layout flush; event refresh includes debounce",evidence}));
 }
}finally{
 browserClient?.close();
 if(browser){browser.kill("SIGTERM");await Promise.race([new Promise(r=>browser.once("close",r)),sleep(1500)])}
 server.close();await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
