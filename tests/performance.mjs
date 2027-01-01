import {createSettingsStore} from "../src/services/settings-store.js";
import {createSessions} from "../src/services/sessions.js";
import {SCHEMA_VERSION,defaultData,defaultSettings} from "../src/core/settings-schema.js";
import {catalog} from "../src/prompts/catalog.js";
import {performance} from "node:perf_hooks";
import assert from "node:assert/strict";
const data=defaultData(),text=catalog("tr")[0].text;
for(let n=0;n<100;n++){const key="chatgpt:00000000-0000-0000-0000-"+String(n).padStart(12,"0");data.checkpoints[key]={chatKey:key,count:0,settings:defaultSettings(),segment:{index:1,startCount:0,activeMs:0},session:{id:"fixture-"+n,text,phase:"STOPPED",reason:"NONE",pending:null}}}
const db={"ol.settings":{schemaVersion:SCHEMA_VERSION,revision:1,data}};let reads=0;
const area={async get(k){reads++;return Object.hasOwn(db,k)?{[k]:structuredClone(db[k])}:{}},async set(v){Object.assign(db,structuredClone(v))}};
const store=createSettingsStore(area),sessions=createSessions(store);
await sessions.list();reads=0;global.gc?.();
const memory=process.memoryUsage(),idleStart=process.cpuUsage(),idleT=performance.now();
await new Promise(r=>setTimeout(r,500));
const idle=process.cpuUsage(idleStart),idleMs=performance.now()-idleT;
const cpu=process.cpuUsage(),t=performance.now();
for(let i=0;i<30;i++)assert.equal((await sessions.list()).length,100);
const active=process.cpuUsage(cpu),activeMs=performance.now()-t;
assert.equal(reads,30);
global.gc?.();const after=process.memoryUsage();
console.log("PERF "+JSON.stringify({environment:process.platform+" "+process.arch+" Node "+process.version,records:100,iterations:30,reads,previousStableListReads:3030,idleMs:Math.round(idleMs),idleCpuMs:(idle.user+idle.system)/1000,activeMs:Math.round(activeMs),activeCpuMs:(active.user+active.system)/1000,meanListMs:activeMs/30,rssBefore:memory.rss,rssAfter:after.rss,heapBefore:memory.heapUsed,heapAfter:after.heapUsed}));

for(const n of [1,2,10]){
 const keys=Object.keys(data.checkpoints).slice(0,n),fixture=structuredClone(data);
 fixture.checkpoints=Object.fromEntries(keys.map(k=>[k,fixture.checkpoints[k]]));
 const local={"ol.settings":{schemaVersion:SCHEMA_VERSION,revision:0,data:fixture}};
 const store=createSettingsStore({async get(k){return {[k]:structuredClone(local[k])}},async set(v){Object.assign(local,structuredClone(v))}});
 const s=createSessions(store);await s.list();
 for(const key of keys){
  const identity={provider:"chatgpt",conversationId:key.slice(8),verified:true};
  const r=await store.read();await s.start(identity,{expectedText:text,revision:r.revision,confirmed:true,language:"tr"});
 }
 const begin=performance.now(),cpu=process.cpuUsage();
 for(let i=0;i<30;i++){assert.equal((await s.list()).length,n);assert.equal(await s.nextLocalDeadline(),null)}
 const usage=process.cpuUsage(cpu);
 console.log("ACTIVE_REFERENCE "+JSON.stringify({targets:n,iterations:30,elapsedMs:performance.now()-begin,cpuMs:(usage.user+usage.system)/1000,rss:process.memoryUsage().rss}));
}

for(const enabled of [false,true]){
 const sample=structuredClone(data);for(const cp of Object.values(sample.checkpoints)){cp.settings.rollover.enabled=enabled;if(enabled)cp.transfer={scope:"normal",history:[],pending:null}}
 const local={"ol.settings":{schemaVersion:SCHEMA_VERSION,revision:1,data:sample}};let reads=0;
 const store=createSettingsStore({async get(k){reads++;return {[k]:structuredClone(local[k])}},async set(v){Object.assign(local,structuredClone(v))}});
 const s=createSessions(store);await s.list();reads=0;const start=performance.now(),cpu=process.cpuUsage();
 for(let i=0;i<30;i++)assert.equal((await s.list()).length,100);
 const usage=process.cpuUsage(cpu);assert.equal(reads,30);
 console.log("ROLLOVER_REFERENCE "+JSON.stringify({enabled,records:100,iterations:30,reads,elapsedMs:performance.now()-start,cpuMs:(usage.user+usage.system)/1000,rss:process.memoryUsage().rss}));
}
