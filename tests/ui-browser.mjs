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
try{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const browser=process.env.CHROME_BIN||"google-chrome";
 const child=spawn(browser,["--headless=new","--window-size=1000,900","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--disable-background-networking","--no-first-run","--no-default-browser-check","--user-data-dir="+profile,"--dump-dom","--virtual-time-budget=20000","http://127.0.0.1:"+server.address().port+"/fixture"],{stdio:["ignore","pipe","pipe"]});
 let html="",err="";
 child.stdout.on("data",x=>html+=x);child.stderr.on("data",x=>err+=x);
 const timer=setTimeout(()=>child.kill("SIGKILL"),45000);
 const code=await new Promise((r,j)=>{child.on("error",j);child.on("close",r)});clearTimeout(timer);
 assert.equal(code,0,err.slice(-1800));
 const outcome=html.match(/<pre id="fixture-result"[^>]*>([\s\S]*?)<\/pre>/)?.[1];
 assert.equal(outcome,"PASS",outcome??html.slice(-2000));console.log("T08/T09/T10 browser DOM integration: PASS");const ux=html.match(/data-ux="([^"]+)"/)?.[1];assert.ok(ux,"UX evidence missing");console.log("UX "+ux.replaceAll("&quot;",'"'));const layout=html.match(/data-layout="([^"]+)"/)?.[1];assert.ok(layout,"layout evidence missing");console.log("R09_LAYOUT "+layout.replaceAll("&quot;",'"'));
}finally{server.close();await rm(profile,{recursive:true,force:true})}
