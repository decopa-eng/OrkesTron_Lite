import test from "node:test";
import assert from "node:assert/strict";
import {createLiveSend,livePageAction} from "../src/adapters/chatgpt/live-send.js";
import {createLocalScheduler,ALARM_NAME} from "../src/services/local-scheduler.js";
import {createAutomaticContinuation} from "../src/services/automatic-continuation.js";
import {createSessions} from "../src/services/sessions.js";
import {createSettingsStore} from "../src/services/settings-store.js";
import {createCommandLibrary} from "../src/services/command-library.js";
import {defaultSettings} from "../src/core/settings-schema.js";
const A="00000000-0000-0000-0000-000000000001",key="chatgpt:"+A,origin="https://chatgpt.com",path="/c/"+A;
const identity={provider:"chatgpt",conversationId:A,verified:true},sender={id:"fixture",frameId:0,documentId:"doc-1",origin,url:origin+path,tab:{id:1}};
const sample=(role="assistant",turn="old-assistant",user="old-user",match=false,generating=false,ready=true,draft="empty")=>({status:"OK",role,turn,user,match,generating,ready,draft});
async function fixture(options={}){
 let ms=0,id=0,clicks=0,granted=true,doc="doc-1",queue=[],calls=[],controller,baseline=sample();
 const db={},area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}};
 const store=createSettingsStore(area),library=createCommandLibrary(store),clock={monotonic:()=>ms,wall:()=>10000+ms};
 const sessions=createSessions(store,{liveConfirmed:options.confirmGate??true,liveAutomatic:options.autoGate??(options.auto===true),clock,makeId:()=>String(++id)});
 const settings={...defaultSettings(),mode:options.auto?"auto":"confirm",turnLimit:options.limit??1};
 await store.saveChat(identity,settings,false);const p=await library.preview(settings.commandId,"tr","continue");
 const session=await sessions.start(identity,{expectedText:p.text,revision:p.revision,confirmed:true,language:"tr"},"normal");
 const row={identity,origin,scope:"normal",windowId:1,tabId:1,active:true};
 controller=createLiveSend({adapter:{async resolve(){return {...row}}},permissions:{async contains(){return granted}},extensionId:"fixture",sessions,clock,automaticEnabled:options.autoGate??(options.auto===true),confirmedEnabled:options.confirmGate??true,nativeTimeoutMs:options.nativeTimeoutMs??5000,delay:async n=>{ms+=n;await options.onDelay?.(controller,n)},execute:async config=>{
  assert.equal(config.world,"ISOLATED");assert.equal(config.func,livePageAction);calls.push(config);
  const [_,action,text,baseTurn,operationId]=config.args;
  if(config.target.frameIds)assert.deepEqual(config.target,{tabId:1,frameIds:[0]});else assert.deepEqual(config.target,{tabId:1,documentIds:["doc-1"]});
  if(options.onNative)await options.onNative(action,controller);
  let result;
  if(action==="sample")result=options.preflight??baseline;
  else if(action==="submit"){
   assert.equal((await sessions.status(identity,session.id)).phase,"AWAITING_EVIDENCE");
   assert.equal(text,session.text);assert.equal(baseTurn,baseline.turn);
   assert.equal((await controller.authorize({version:1,type:"live.authorize",operationId},{...sender,documentId:"wrong"})).ok,false);
   assert.equal((await controller.authorize({version:1,type:"live.authorize",operationId},sender)).ok,true);
   assert.equal((await controller.authorize({version:1,type:"live.authorize",operationId},sender)).ok,false);
   await options.beforeCommit?.(controller, n=>ms+=n);
   const grant=await controller.authorize({version:1,type:"live.commit",operationId},sender);
   if(grant.ok){clicks++;result={status:"ATTEMPTED"}}else result={status:"UNKNOWN"};
  }else if(action==="cleanup")result={status:"CLEANED"};
  else {result=queue.shift()??{status:"UNKNOWN"};if(result.status==="OK"&&result.ready)baseline=result}
  return [{frameId:0,documentId:doc,result}];
 }});
 return {controller,sessions,session,store,calls,clock,setActive:v=>row.active=v,advance:n=>ms+=n,setBaseline:v=>baseline=v,send:()=>controller.send(1,key,session.id,session.text,true),setQueue:q=>queue=[...q],clicks:()=>clicks,deny:()=>granted=false,changeDoc:()=>doc="doc-2"};
}
const good=()=>[sample("user","new-user","new-user",true,false,false),sample("assistant","new-assistant","new-user",true,true,false),sample("assistant","new-assistant","new-user",true,false,true),sample("assistant","new-assistant","new-user",true,false,true),sample("assistant","new-assistant","new-user",true,false,true)];
test("confirmed live controller reserves before one click, counts only exact new delivered and completed turn",async()=>{
 const f=await fixture();f.setQueue(good());
 assert.deepEqual(await f.send(),{status:"AWAITING_EVIDENCE",delivery:"ATTEMPTED"});
 const result=await f.controller.settled(key);assert.equal(result.count,1);assert.equal(result.phase,"COMPLETE");assert.equal(f.clicks(),1);
 await assert.rejects(f.send(),/INVALID_TRANSITION/);assert.equal(f.clicks(),1);
});
test("confirmed live controller rejects occupied draft, old user regeneration, missing completion and mismatched text",async()=>{
 const occupied=await fixture({preflight:sample("assistant","old-assistant","old-user",false,false,false,"occupied")});await assert.rejects(occupied.send(),/INVALID_TRANSITION/);assert.equal(occupied.clicks(),0);
 for(const q of [[sample("assistant","new-assistant","old-user",true,true,false)],[sample("user","new-user","new-user",false,false,false)],[sample("user","new-user","new-user",true,false,false),sample("assistant","new-assistant","new-user",true,false,true)]]){
  const f=await fixture();f.setQueue(q);await f.send();await f.controller.settled(key);const state=await f.sessions.status(identity,f.session.id);assert.equal(state.count,0);assert.equal(state.phase,"INTERVENTION_REQUIRED");assert.equal(f.clicks(),1);
 }
});
test("confirmed live controller revokes exact grant before click on stop, never retries",async()=>{
 const f=await fixture({beforeCommit:c=>c.invalidate(1)});await assert.rejects(f.send(),/SESSION_HALTED/);assert.equal(f.clicks(),0);const state=await f.sessions.status(identity,f.session.id);assert.equal(state.count,0);assert.equal(state.phase,"INTERVENTION_REQUIRED");
});
test("confirmed mode retains existing wait and single counter, not synthetic authority",async()=>{
 const f=await fixture({limit:2});f.setQueue(good());await f.send();const result=await f.controller.settled(key);assert.equal(result.count,1);assert.equal(result.phase,"WAITING");assert.equal(f.clicks(),1);await assert.rejects(f.sessions.reserveFixture(identity,f.session.id),/MODE_BLOCKED/);
});

test("confirmed live controller never clicks after native grant age exceeds freshness bound",async()=>{
 const f=await fixture({beforeCommit:(_,advance)=>advance(5001)});
 await assert.rejects(f.send(),/UNCERTAIN_OUTCOME/);assert.equal(f.clicks(),0);
 assert.equal((await f.sessions.status(identity,f.session.id)).phase,"INTERVENTION_REQUIRED");
});

test("confirmed short generation captured between samples still needs stable new-turn completion",async()=>{
 const f=await fixture();
 const finished=sample("assistant","new-assistant","new-user",true,false,true);
 f.setQueue([{...finished,started:{turn:"new-assistant",user:"new-user",age:0,wallAge:0}},finished,finished,finished]);
 await f.send();const result=await f.controller.settled(key);
 assert.equal(result.count,1);assert.equal(result.phase,"COMPLETE");assert.equal(f.clicks(),1);
});
test("captured generation cannot authorize a different or stale turn",async()=>{
 for(const started of [{turn:"other-assistant",user:"new-user",age:0,wallAge:0},{turn:"new-assistant",user:"old-user",age:0,wallAge:0},{turn:"new-assistant",user:"new-user",age:5001,wallAge:5001},{turn:"new-assistant",user:"new-user",age:1,wallAge:3000}]){
  const f=await fixture();f.setQueue([{...sample("assistant","new-assistant","new-user",true,false,true),started}]);
  await f.send();await f.controller.settled(key);const result=await f.sessions.status(identity,f.session.id);
  assert.equal(result.count,0);assert.equal(result.phase,"INTERVENTION_REQUIRED");
 }
});

test("native observation timeout and late result never count or retry",async()=>{
 let release;
 const gate=new Promise(r=>release=r);
 const f=await fixture({nativeTimeoutMs:30,onNative:action=>action==="observe"?gate:undefined});
 await f.send();await f.controller.settled(key);
 assert.equal((await f.sessions.status(identity,f.session.id)).phase,"INTERVENTION_REQUIRED");
 assert.equal(f.clicks(),1);assert.equal(f.calls.filter(x=>x.args[1]==="observe").length,1);
 release();await Promise.resolve();assert.equal((await f.sessions.status(identity,f.session.id)).count,0);
});
test("exact live cancellation releases stalled observation without invalidating a different session",async()=>{
 let enter,release;const entered=new Promise(r=>enter=r),gate=new Promise(r=>release=r);
 const f=await fixture({onNative:action=>{if(action==="observe"){enter();return gate}}});
 await f.send();await entered;
 const done=f.controller.settled(key);
 f.controller.invalidate(undefined,key,"stale-session");
 assert.equal((await f.sessions.status(identity,f.session.id)).phase,"AWAITING_EVIDENCE");
 f.controller.invalidate(undefined,key,f.session.id);
 await done;assert.equal((await f.sessions.status(identity,f.session.id)).phase,"INTERVENTION_REQUIRED");
 release();assert.equal(f.clicks(),1);assert.equal((await f.sessions.status(identity,f.session.id)).count,0);
});
test("native submit timeout revokes a late grant and leaves no second attempt",async()=>{
 let release;const gate=new Promise(r=>release=r);
 const f=await fixture({nativeTimeoutMs:30,onNative:action=>action==="submit"?gate:undefined});
 await assert.rejects(f.send(),/LIVE_PROBE_UNAVAILABLE/);
 assert.equal((await f.sessions.status(identity,f.session.id)).phase,"INTERVENTION_REQUIRED");
 release();await Promise.resolve();assert.equal(f.clicks(),0);assert.equal((await f.sessions.status(identity,f.session.id)).count,0);
});

const armConfig=f=>({identity,tabId:1,key,id:f.session.id,text:f.session.text,confirmed:true});
const autoFor=f=>createAutomaticContinuation({sessions:f.sessions,live:f.controller,clock:f.clock,enabled:true});
test("T07-11 automatic local path uses same durable completion, delay and final limit without extra click",async()=>{
 const f=await fixture({auto:true,limit:2}),a=autoFor(f);
 await a.arm(armConfig(f));assert.equal(f.clicks(),0);
 f.setQueue(good());assert.equal((await a.pump()).started,1);await a.settled();
 assert.equal((await f.sessions.status(identity,f.session.id)).count,1);
 assert.equal((await a.pump()).started,0);assert.equal(f.clicks(),1);
 const calls=[],scheduler=createLocalScheduler({sessions:f.sessions,clock:f.clock.wall,alarms:{async create(name,config){calls.push([name,config.when])},async clear(){}},recheck:()=>a.pump()});
 assert.equal((await scheduler.sync()).status,"SCHEDULED");assert.equal(calls.length,1);
 f.advance(5000);
 const done=sample("assistant","second-assistant","second-user",true,false,true);
 f.setQueue([sample("user","second-user","second-user",true,false,false),sample("assistant","second-assistant","second-user",true,true,false),done,done,done]);
 await scheduler.onAlarm("foreign");assert.equal(f.clicks(),1);
 await scheduler.onAlarm(ALARM_NAME);await a.settled();
 assert.equal((await f.sessions.status(identity,f.session.id)).phase,"COMPLETE");assert.equal(f.clicks(),2);assert.equal(a.size(),0);
 assert.equal((await a.pump()).started,0);
});
test("T07-11 automatic authority is default off; no stale wake or replacement turn can submit",async()=>{
 const normal=await fixture();
 await assert.rejects(createAutomaticContinuation({sessions:normal.sessions,live:normal.controller}).arm(armConfig(normal)),/MODE_BLOCKED/);
 await assert.rejects(normal.controller.sendAutomatic({},normal.session.text,()=>{}),/MODE_BLOCKED/);
 for(const gap of [60000,3600000,86400000,259200000]){
  const f=await fixture({auto:true}),a=autoFor(f);await a.arm(armConfig(f));f.advance(gap);
  assert.equal((await a.pump()).started,0);assert.equal(f.clicks(),0);assert.equal(a.size(),0);
 }
 for(const change of [f=>f.changeDoc(),f=>f.setBaseline(sample("assistant","unrelated","other-user"))]){
  const f=await fixture({auto:true}),a=autoFor(f);await a.arm(armConfig(f));change(f);
  await a.pump();await a.settled();assert.equal(f.clicks(),0);assert.equal(a.size(),0);
 }
});
test("T07-11 explicit exact cancel and worker reconstruction never acquire automatic authority",async()=>{
 const f=await fixture({auto:true}),a=autoFor(f);
 await assert.rejects(a.arm({...armConfig(f),confirmed:false}),/SESSION_CONFIRMATION_REQUIRED/);
 await a.arm(armConfig(f));a.cancel(key,"old");assert.equal(a.size(),1);
 const fresh=autoFor(f);assert.equal((await fresh.pump()).started,0);
 a.cancel(key,f.session.id);assert.equal((await a.pump()).started,0);assert.equal(f.clicks(),0);
});

test("T07-11 automatic queue isolates a failed target, rotates ready targets, and bounds parallel work",async()=>{
 let now=0;const states=new Map(),gates=new Map(),starts=[],faults=[];
 const clock={monotonic:()=>now,wall:()=>10000+now};
 const make=n=>({identity:{provider:"chatgpt",conversationId:String(n),verified:true},tabId:n,key:"chatgpt:"+n,id:"s"+n,text:"own prompt",confirmed:true});
 const configs=[1,2,3].map(make);
 for(const c of configs)states.set(c.key,{id:c.id,count:0,turnLimit:2,phase:"READY",text:c.text,settings:{mode:"auto",delaySeconds:3,rollover:{enabled:false}}});
 const sessions={async status(i){return states.get("chatgpt:"+i.conversationId)},async disrupt(i){const k="chatgpt:"+i.conversationId;faults.push(k);states.get(k).phase="INTERVENTION_REQUIRED"}};
 const live={async bindAutomatic(tabId,key,id){return {tabId,key,id}},invalidate(){},async sendAutomatic(b,text,guard){guard();starts.push(b.key);return new Promise((resolve,reject)=>gates.set(b.key,{resolve,reject}))}};
 const a=createAutomaticContinuation({sessions,live,enabled:true,clock,parallel:2});
 for(const c of configs)await a.arm(c);
 assert.equal((await a.pump()).started,2);assert.deepEqual(starts,["chatgpt:1","chatgpt:2"]);
 assert.equal((await a.pump()).started,0);
 states.get("chatgpt:1").count=1;states.get("chatgpt:1").phase="WAITING";
 gates.get("chatgpt:1").resolve({state:{...states.get("chatgpt:1")},binding:{key:"chatgpt:1",id:"s1",tabId:1}});
 gates.get("chatgpt:2").reject(Error("unavailable"));await a.settled();
 assert.deepEqual(faults,["chatgpt:2"]);assert.equal(a.size(),2);
 now=3000;states.get("chatgpt:1").phase="READY";
 assert.equal((await a.pump()).started,2);assert.deepEqual(starts,["chatgpt:1","chatgpt:2","chatgpt:3","chatgpt:1"]);
 a.cancel();gates.get("chatgpt:3").reject(Error("canceled"));gates.get("chatgpt:1").reject(Error("canceled"));await a.settled();
 assert.deepEqual(faults,["chatgpt:2"]);assert.equal(a.size(),0);
});
test("T07-11 revoked automatic job cannot race rearming the same master",{timeout:10000},async()=>{
 let release,entered;const gate=new Promise(r=>release=r),ready=new Promise(r=>entered=r);
 const f=await fixture({auto:true,onNative:action=>{if(action==="sample"&&f.calls.length>1){entered();return gate}}});
 const a=autoFor(f);await a.arm(armConfig(f));assert.equal((await a.pump()).started,1,"expected native observation to start");await ready;
 a.cancel(key,f.session.id);
 await assert.rejects(a.arm(armConfig(f)),/INVALID_TRANSITION/);
 await a.settled();release();
 assert.equal(f.clicks(),0);assert.equal(a.size(),0);
});

test("dynamic automatic gate revocation before native commit prevents click and count",async()=>{
 let enabled=true,a;
 const f=await fixture({auto:true,autoGate:()=>enabled,beforeCommit:async()=>{enabled=false;await a.revoke()}});
 a=createAutomaticContinuation({sessions:f.sessions,live:f.controller,clock:f.clock,enabled:()=>enabled});
 await a.arm(armConfig(f));await a.pump();await a.settled();
 const result=await f.sessions.status(identity,f.session.id);
 assert.equal(f.clicks(),0);assert.equal(result.count,0);assert.equal(result.phase,"INTERVENTION_REQUIRED");
 assert.equal(a.size(),0);enabled=true;assert.equal((await a.pump()).started,0);
});

test("confirmed feature revocation before native commit prevents click and isolates the mode",async()=>{
 let enabled=true;
 const f=await fixture({confirmGate:()=>enabled,beforeCommit:async controller=>{enabled=false;controller.invalidateMode("confirm")}});
 await assert.rejects(f.send());assert.equal(f.clicks(),0);
 assert.equal((await f.sessions.status(identity,f.session.id)).count,0);
 await assert.rejects(f.send(),/MODE_BLOCKED/);
});
test("confirmed preference off pauses ready session without rearming it on enable",async()=>{
 let enabled=true;const f=await fixture({confirmGate:()=>enabled});
 enabled=false;await f.sessions.revokeLiveMode("confirm");
 assert.equal((await f.sessions.status(identity,f.session.id)).phase,"PAUSED");
 await assert.rejects(f.send(),/MODE_BLOCKED/);
 enabled=true;assert.equal((await f.sessions.status(identity,f.session.id)).phase,"PAUSED");
 assert.equal(f.clicks(),0);
});

test("R08 pinned automatic lease can continue after ordinary tab switch; initial arm still requires active",async()=>{
 const f=await fixture({auto:true,limit:2}),a=autoFor(f);
 f.setActive(false);await assert.rejects(a.arm(armConfig(f)),/INVALID_TRANSITION/);
 f.setActive(true);await a.arm(armConfig(f));
 f.setActive(false);f.setQueue(good());assert.equal((await a.pump()).started,1);await a.settled();
 assert.equal(f.clicks(),1);assert.equal((await f.sessions.status(identity,f.session.id)).count,1);
 f.advance(5000);f.changeDoc();
 await a.pump();await a.settled();assert.equal(f.clicks(),1);assert.equal(a.size(),0);
});
test("R08 confirmed sending still requires active tab at initial and final grant",async()=>{
 const f=await fixture();f.setActive(false);
 await assert.rejects(f.send(),/INVALID_TARGET/);assert.equal(f.clicks(),0);
 let g;g=await fixture({beforeCommit:()=>g.setActive(false)});
 await assert.rejects(g.send());assert.equal(g.clicks(),0);assert.equal((await g.sessions.status(identity,g.session.id)).count,0);
});

test("R08 automatic mode-wide revocation covers durable checkpoints without memory leases",async()=>{
 let enabled=true;
 for(const phase of ["READY","WAITING","AWAITING_EVIDENCE"]){
  const f=await fixture({auto:true,autoGate:()=>enabled,limit:3});
  if(phase!=="READY"){
   const operation=await f.sessions.reserveLive(identity,f.session.id,{expectedText:f.session.text,confirmed:true,scope:"normal",mode:"auto"},()=>{});
   if(phase==="WAITING")await f.sessions.completeLive(identity,{chatKey:key,sessionId:f.session.id,operationId:operation.operationId},()=>{});
  }
  assert.equal((await f.sessions.status(identity,f.session.id)).phase,phase);
  enabled=false;
  await f.sessions.revokeLiveMode("auto");
  const state=await f.sessions.status(identity,f.session.id);
  assert.equal(state.phase,phase==="AWAITING_EVIDENCE"?"INTERVENTION_REQUIRED":"PAUSED");
  assert.equal(state.reason,phase==="AWAITING_EVIDENCE"?"UNCERTAIN_OUTCOME":"RESTART_REQUIRES_USER");
  assert.equal(state.count,phase==="WAITING"?1:0);
  enabled=true;
  assert.equal((await f.sessions.status(identity,f.session.id)).phase,state.phase);
  assert.equal(f.clicks(),0);
 }
});
test("R08 failed durable mode-revocation read latches session safety",async()=>{
 let enabled=true;
 const f=await fixture({auto:true,autoGate:()=>enabled});
 const read=f.store.read;
 f.store.read=async()=>{throw Error("storage unavailable")};
 enabled=false;
 await assert.rejects(f.sessions.revokeLiveMode("auto"),/storage unavailable/);
 f.store.read=read;enabled=true;
 const state=await f.sessions.status(identity,f.session.id);
 assert.equal(state.halted,true);
 await assert.rejects(f.sessions.reserveLive(identity,f.session.id,{expectedText:f.session.text,confirmed:true,scope:"normal",mode:"auto"},()=>{}),/SESSION_HALTED/);
 assert.equal(f.clicks(),0);
});

test("R08 existing coordinator reports its local wait even when checkpoint is already READY",async()=>{
 let now=0,phase="READY",count=0;
 const clock={monotonic:()=>now,wall:()=>10000+now};
 const config={identity:{provider:"chatgpt",conversationId:"test",verified:true},tabId:1,key:"chatgpt:test",id:"master",text:"fixture",confirmed:true};
 const settings={mode:"auto",delaySeconds:5,rollover:{enabled:false}};
 const state=()=>({id:config.id,phase,count,text:config.text,turnLimit:3,settings});
 const a=createAutomaticContinuation({sessions:{async status(){return state()},async disrupt(){phase="INTERVENTION_REQUIRED"}},live:{async bindAutomatic(){return {}},async sendAutomatic(){count++;phase="WAITING";now=1000;return {state:state(),binding:{}}},invalidate(){}},clock,enabled:true});
 await a.arm(config);
 await a.pump();await a.settled();
 phase="READY";now=5500;
 const waiting=await a.pump();assert.equal(waiting.started,0);assert.equal(waiting.remainingMs,500);assert.equal(count,1);
 a.cancel();assert.equal((await a.pump()).remainingMs,null);
});
