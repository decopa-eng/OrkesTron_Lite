import {createServer} from "node:http";
import {readFile,mkdtemp,rm} from "node:fs/promises";
import {resolve,extname,join} from "node:path";
import {tmpdir} from "node:os";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
const root=process.cwd(),profile=await mkdtemp(join(tmpdir(),"ol-ui-"));
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,"http://localhost").pathname;
  if(path==="/fixture"){
   const html=(await readFile(join(root,"src/ui/popup.html"),"utf8")).replace('href="popup.css"','href="/src/ui/popup.css"').replace('src="popup.js"','src="/tests/fixtures/ui-browser.js"');
   res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end(html);return;
  }
  if(!/^\/(src\/[a-zA-Z0-9_./-]+|tests\/fixtures\/ui-browser\.js)$/.test(path)||path.includes("..")){res.writeHead(404);res.end();return}
  const file=resolve(root,"."+path),buf=await readFile(file);
  res.writeHead(200,{"Content-Type":extname(file)===".css"?"text/css":"text/javascript; charset=utf-8"});res.end(buf);
 }catch{res.writeHead(404);res.end()}
});
// Native File.text(), Blob reads and browser IPC are not driven by Chromium's
// virtual clock. Keep the existing fixture assertions on a real-time clock.
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let child,socket,err="",spawnError=null;
function cdp(url){
 socket=new WebSocket(url);let serial=0;const pending=new Map();
 socket.addEventListener("message",event=>{const m=JSON.parse(event.data),p=pending.get(m.id);if(!p)return;clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)});
 socket.addEventListener("close",()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error("CDP disconnected"))}pending.clear()});
 const ready=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error("CDP connection timeout")),5000);socket.addEventListener("open",()=>{clearTimeout(timer);resolve()},{once:true});socket.addEventListener("error",()=>{clearTimeout(timer);reject(Error("CDP connection failed"))},{once:true})});
 return {ready,call(method,params={}){return new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout: "+method))},5000);pending.set(id,{resolve,reject,timer});try{socket.send(JSON.stringify({id,method,params}))}catch(e){clearTimeout(timer);pending.delete(id);reject(e)}})}};
}
try{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const browser=process.env.CHROME_BIN||"google-chrome";
 child=spawn(browser,["--headless=new","--window-size=1000,900","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--disable-background-networking","--no-first-run","--no-default-browser-check","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:["ignore","ignore","pipe"]});
 child.on("error",e=>{spawnError=e});child.stderr.on("data",x=>{err=(err+x).slice(-4000)});
 // Cold Chromium startup and fixture execution are different phases.
 // On a loaded runner the first DBus messages can arrive after ten seconds.
 const startup=performance.now(),startupDeadline=startup+30000;
 let port,page,lastStartupError="DevToolsActivePort not yet available";
 while(performance.now()<startupDeadline){
  if(spawnError)throw spawnError;
  if(child.exitCode!==null||child.signalCode!==null)throw Error("Chromium exited during startup: "+err);
  try{
   const candidate=(await readFile(join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0].trim();
   if(!/^\d{1,5}$/.test(candidate)||Number(candidate)<1||Number(candidate)>65535)throw Error("Invalid DevTools port");
   port=candidate;
   const response=await fetch("http://127.0.0.1:"+port+"/json/list",{signal:AbortSignal.timeout(Math.max(1,Math.min(1000,Math.ceil(startupDeadline-performance.now()))))});
   if(!response.ok)throw Error("DevTools HTTP "+response.status);
   const targets=await response.json();
   page=targets.find(t=>t.type==="page"&&typeof t.webSocketDebuggerUrl==="string");
   if(page)break;
   lastStartupError="DevTools page not yet available";
  }catch(e){lastStartupError=e.code==="ENOENT"?"DevToolsActivePort not yet available":String(e.message)}
  await sleep(Math.max(0,Math.min(100,startupDeadline-performance.now())));
 }
 assert.ok(page?.webSocketDebuggerUrl,"Chromium startup deadline exceeded after "+Math.round(performance.now()-startup)+"ms; port="+(port??"unavailable")+"; "+lastStartupError+"\n"+err);
 console.log("UI_BROWSER_STARTUP_MS "+Math.round(performance.now()-startup));
 const client=cdp(page.webSocketDebuggerUrl);await client.ready;
 await client.call("Page.enable");
 // The fixture exercises real focus transitions; use its own foreground page.
 await client.call("Page.bringToFront");
 const url="http://127.0.0.1:"+server.address().port+"/fixture";
 const navigation=await client.call("Page.navigate",{url});
 assert.ok(!navigation.errorText,"fixture navigation failed: "+navigation.errorText);
 let state;const deadline=performance.now()+45000;
 while(performance.now()<deadline){
  if(spawnError)throw spawnError;if(child.exitCode!==null)throw Error("Chromium exited: "+err);
  const v=await client.call("Runtime.evaluate",{expression:`({url:location.href,outcome:document.getElementById("fixture-result")?.textContent,ux:document.documentElement?.dataset.ux,layout:document.documentElement?.dataset.layout})`,returnByValue:true});
  if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description??v.exceptionDetails.text);
  state=v.result.value;if(state?.outcome&&state.outcome!=="RUNNING")break;await sleep(50);
 }
 assert.equal(state?.outcome,"PASS",state?.outcome&&state.outcome!=="RUNNING"?state.outcome:"Fixture real-time deadline exceeded: "+JSON.stringify(state)+"\n"+err);
 // The native skip link intentionally adds a same-document fragment.
 // Allow only that known destination, retaining exact origin/path/query identity.
 const fixtureUrl=new URL(state.url);
 assert.ok(fixtureUrl.hash===""||fixtureUrl.hash==="#workspace-content","unexpected fixture fragment");
 fixtureUrl.hash="";
 assert.equal(fixtureUrl.href,url,"fixture origin/path/query");
 assert.ok(state.ux,"UX evidence missing");assert.ok(state.layout,"layout evidence missing");
 JSON.parse(state.ux);JSON.parse(state.layout);
 console.log("T08/T09/T10 browser DOM integration: PASS");console.log("UX "+state.ux);console.log("R09_LAYOUT "+state.layout);
}finally{
 socket?.close();if(child&&child.pid&&child.exitCode===null&&child.signalCode===null){child.kill("SIGKILL");await Promise.race([new Promise(r=>child.once("close",r)),sleep(2000)])}
 server.close();await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
