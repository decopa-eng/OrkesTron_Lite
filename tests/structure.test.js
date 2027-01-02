import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync,readdirSync,existsSync } from "node:fs";
import { join,dirname,normalize } from "node:path";
const read=p=>readFileSync(p,"utf8");
test("manifest and runtime boundaries",()=>{
 const m=JSON.parse(read("manifest.json")),p=JSON.parse(read("package.json"));
 assert.equal(m.manifest_version,3);assert.deepEqual(m.permissions,["storage","sidePanel","notifications","alarms"]);assert.equal(m.side_panel.default_path,m.action.default_popup);assert.ok(existsSync(m.icons["48"]));
 assert.deepEqual(m.host_permissions,["https://chatgpt.com/*","https://chat.openai.com/*"]);assert.equal(m.content_scripts,undefined);assert.deepEqual(m.optional_permissions,["power","scripting"]);assert.ok(!m.permissions.includes("tabs")&&!m.permissions.includes("scripting"));
 assert.ok(existsSync(m.background.service_worker));assert.ok(existsSync(m.action.default_popup));
 assert.equal(p.dependencies,undefined);
 const html=read(m.action.default_popup);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(new Set(ids).size,ids.length,"unique static DOM IDs");
 for(const x of html.matchAll(/\b(src|href)="([^"]+)"/g)){
  const [,attr,target]=x;
  if(attr==="href"&&target.startsWith("#")){
   assert.ok(ids.includes(target.slice(1)),"missing same-document anchor: "+target);
  }else{
   assert.ok(existsSync(join(dirname(m.action.default_popup),target)),"missing local asset: "+target);
  }
 }
 for(const x of html.matchAll(/\b(?:aria-controls|aria-labelledby|aria-describedby|for)="([^"]+)"/g))
  for(const id of x[1].split(/\s+/))assert.ok(ids.includes(id),"missing static DOM reference: "+id);
 const paths=readdirSync("src",{recursive:true}).filter(x=>x.endsWith(".js")).map(x=>join("src",x));
 const graph=new Map(paths.map(p=>[p,[...read(p).matchAll(/from "(\.[^"]+)"/g)].map(x=>normalize(join(dirname(p),x[1])))]));
 function visit(p,stack=[]){assert.ok(graph.has(p));assert.ok(!stack.includes(p),"cyclic import");for(const x of graph.get(p))visit(x,[...stack,p]);}
 for(const p of paths)visit(p);
});

test("T10 production source: local CSP, no network or arbitrary injection sinks",()=>{
 const m=JSON.parse(read("manifest.json"));
 assert.match(m.content_security_policy.extension_pages,/connect-src 'none'/);
 assert.match(m.content_security_policy.extension_pages,/object-src 'none'/);
 assert.match(m.content_security_policy.extension_pages,/frame-ancestors 'none'/);
 assert.equal(m.externally_connectable,undefined);assert.equal(m.web_accessible_resources,undefined);
 for(const path of readdirSync("src",{recursive:true}).filter(x=>x.endsWith(".js"))){
  const s=read(join("src",path));
  assert.doesNotMatch(s,/\b(?:fetch|XMLHttpRequest|WebSocket|eval)\s*\(|\.innerHTML\s*=|\.insertAdjacentHTML\s*\(/,path);
  if(path!=="background.js")assert.doesNotMatch(s,/chrome\.scripting\b/,path);
  if(path==="background.js")assert.equal([...s.matchAll(/chrome\.scripting\.executeScript\(/g)].length,1);
 }
});

test("T07 live probe is isolated, control-only and has no mutation or content extraction sinks",()=>{
 const s=read("src/adapters/chatgpt/live-probe.js");
 assert.doesNotMatch(s,/\b(?:textContent|innerText|innerHTML|outerHTML|cookie|localStorage|sessionStorage|value|click|dispatchEvent|execCommand|MutationObserver)\s*(?:[.(=;])/);
 assert.match(s,/execute\(\{target,world:"ISOLATED",func:readLiveControls/);
 assert.match(s,/read\(\{tabId,frameIds:\[0\]\}\)/);
 assert.match(s,/read\(\{tabId,documentIds:\[first\.documentId\]\}\)/);
});

test("confirmed send has one explicit normal UI click and no assistant content extraction or provider endpoint",()=>{
 const s=read("src/adapters/chatgpt/live-send.js");
 assert.equal([...s.matchAll(/\.click\(\)/g)].length,1);
 assert.match(s,/world:"ISOLATED",func:livePageAction/);
 assert.match(s,/documentIds:\[docId\]/);
 assert.match(s,/user\.id!==baseline/);
 assert.match(s,/copy-turn-action-button/);
 assert.match(s,/e\.isTrusted/);
 assert.match(s,/live\.commit/);
 assert.doesNotMatch(s,/\b(?:fetch|XMLHttpRequest|WebSocket|cookie|localStorage|sessionStorage|innerHTML|outerHTML)\b/);
});

test("automatic continuation has a default-off local gate and no unconditional runtime grant",()=>{
 const bg=read("src/background.js");
 assert.doesNotMatch(bg,/automaticEnabled:\s*true|liveAutomatic:\s*true|liveConfirmed:\s*true|confirmedEnabled:\s*true/);
 assert.match(bg,/liveConfirmed:confirmedGate.enabled/);
 assert.match(bg,/confirmedEnabled:confirmedGate.enabled/);
 assert.match(bg,/liveAutomatic:gate.enabled/);
 assert.match(bg,/automaticEnabled:gate.enabled/);
 assert.match(read("src/services/feature-gate.js"),/let enabled=false/);
 assert.match(read("src/adapters/chatgpt/capabilities.js"),/automatic\?"EXPERIMENTAL":"BLOCKED"/);
});

test("automatic rollover local transaction has no production runtime message or provider adapter",()=>{
 for(const path of ["src/background.js","src/services/messaging.js","src/services/chat-targets.js"])assert.doesNotMatch(read(path),/reserveAutoRolloverFixture|transferAutoRolloverFixture/);
 assert.match(read("src/services/sessions.js"),/async function reserveAutoRollover[\s\S]*?allowContinuation\(\)/);
});

test("R08 automatic disable cancels local leases and reconciles all durable automatic checkpoints",()=>{
 const bg=read("src/background.js");
 assert.match(bg,/automatic\?\.cancel\(\);liveSend\.invalidateMode\("auto"\);return sessions\.revokeLiveMode\("auto"\)/);
 assert.match(bg,/liveSend\.invalidateMode\("confirm"\);return sessions\.revokeLiveMode\("confirm"\)/);
});
