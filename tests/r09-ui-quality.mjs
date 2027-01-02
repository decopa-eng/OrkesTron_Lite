import {createServer} from "node:http";
import {readFile,mkdtemp,rm,readdir} from "node:fs/promises";
import {resolve,join,extname} from "node:path";
import {tmpdir} from "node:os";
import {spawn,execFileSync} from "node:child_process";
import {performance} from "node:perf_hooks";
import assert from "node:assert/strict";

const root=process.cwd(),baseline=resolve(process.argv[2]??".r09-baseline");
const BASE="45469ecce8acacebbff940fa1d98a665b3ecf054";
assert.equal(execFileSync("git",["-C",baseline,"rev-parse","HEAD"],{encoding:"utf8"}).trim(),BASE);
const files=async dir=>["manifest.json","package.json",...(await readdir(join(dir,"src"),{recursive:true,withFileTypes:true})).filter(x=>x.isFile()).map(x=>join(x.parentPath,x.name).slice(dir.length+1))].filter(x=>!x.startsWith("src/ui/")).sort();
const expected=await files(baseline),actual=await files(root);
assert.deepEqual(actual,expected,"R09 non-UI production inventory changed");
for(const p of expected)assert.deepEqual(await readFile(join(root,p)),await readFile(join(baseline,p)),"R09 protected source changed: "+p);
console.log("R09_SCOPE "+JSON.stringify({baseline:BASE,unchangedProtectedFiles:expected.length,manifest:true,package:true}));

const profile=await mkdtemp(join(tmpdir(),"ol-r09-quality-"));
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://localhost"),path=u.pathname;
  if(path==="/fixture"){
   const old=u.searchParams.get("baseline")==="1",prefix=old?"/baseline":"";
   const html=(await readFile(join(old?baseline:root,"src/ui/popup.html"),"utf8")).replace('href="popup.css"','href="'+prefix+'/src/ui/popup.css"').replace('src="popup.js"','src="/tests/fixtures/ui-browser.js"');
   res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end(html);return;
  }
  if(!/^\/(?:baseline\/)?src\/[a-zA-Z0-9_./-]+$/.test(path)&&path!=="/tests/fixtures/ui-browser.js"||path.includes("..")){res.writeHead(404);res.end();return}
  const old=path.startsWith("/baseline/"),file=resolve(old?baseline:root,"."+(old?path.slice(9):path));
  res.writeHead(200,{"Content-Type":extname(file)===".css"?"text/css":"text/javascript; charset=utf-8"});
  res.end(await readFile(file));
 }catch{res.writeHead(404);res.end()}
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let browser;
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
    if(i===4){
     const v=await client.call("Runtime.evaluate",{expression:"window.r09Benchmark.measure(30)",awaitPromise:true,returnByValue:true});
     if(v.exceptionDetails)throw Error(label+" benchmark: "+(v.exceptionDetails.exception?.description??v.exceptionDetails.text));
     byVersion[label].warm=v.result.value;
    }
   }finally{client.close();await fetch(debug+"/json/close/"+target.id)}
  }
  const row={records:n};
  for(const [k,v] of Object.entries(byVersion))row[k]={initial:stats(v.initial),...Object.fromEntries(Object.entries(v.warm).map(([name,xs])=>[name,stats(xs)]))};
  const review=[];
  if(row.current.initial.median>row.baseline.initial.median*1.2)review.push("initial");
  for(const name of ["search","clearSearch","selection","eventRefresh"])if(row.current[name].p95>Math.max(100,row.baseline[name].p95*1.2))review.push(name);
  row.review=review;evidence.push(row);
 }
 console.log("R09_UI_PERF "+JSON.stringify({environment:process.platform+" "+process.arch+" Node "+process.version,browser:version.Browser,baseline:BASE,clock:"real Chromium performance.now; layout flush; event refresh includes debounce",evidence}));
}finally{
 if(browser){browser.kill("SIGTERM");await Promise.race([new Promise(r=>browser.once("close",r)),sleep(1500)])}
 server.close();await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
