import test from "node:test";
import assert from "node:assert/strict";
import {badgeState,terminalEvent,createBrowserStatus} from "../src/services/browser-status.js";
import {openNativePanel,openStandalone} from "../src/ui/presentation.js";
import {defaultData} from "../src/core/settings-schema.js";
import {createSettingsStore} from "../src/services/settings-store.js";
import {parseRequest} from "../src/services/messaging.js";
test("T09 badge priority, active and paused counts, localized title",()=>{
 const rows=[{phase:"READY"},{phase:"WAITING"},{phase:"PAUSED"}];
 assert.equal(badgeState(rows).text,"2");assert.equal(badgeState(rows.slice(2),"en").text,"1");
 assert.equal(badgeState([...rows,{phase:"INTERVENTION_REQUIRED"}]).text,"!");
 assert.match(badgeState(rows,"en").title,/Active: 2/);
 assert.equal(badgeState([]).text,"");assert.equal(badgeState([],"en",true).text,"!");
});
test("T09 notification dedup persists across worker recreation; sound/visual and denied permission",async()=>{
 const data=defaultData(),memory={},shown=[],badges=[];let rows=[],permission="granted";
 const area={async get(k){return {[k]:structuredClone(memory[k])}},async set(v){Object.assign(memory,structuredClone(v))}};
 const args={area,store:{async read(){return {data}}},sessions:{async list(){return rows}},action:{async setBadgeBackgroundColor(){},async setBadgeText(x){badges.push(x.text)},async setTitle(){}},notifications:{async getPermissionLevel(){return permission},async create(x){shown.push(x)}}};
 let s=createBrowserStatus(args);await s.sync();
 rows=[{chatKey:"a",id:"1",phase:"READY",settings:{sound:false}}];await s.sync();assert.equal(shown.length,0);
 rows[0].phase="COMPLETE";await s.sync();await s.sync();assert.equal(shown.length,1);assert.equal(shown[0].silent,true);
 s=createBrowserStatus(args);await s.sync();assert.equal(shown.length,1);
 data.preferences.visualNotifications=false;rows[0]={...rows[0],id:"2",phase:"INTERVENTION_REQUIRED",reason:"USAGE_LIMIT"};await s.sync();assert.equal(shown.length,1);assert.equal(badges.at(-1),"!");
 data.preferences.visualNotifications=true;await s.sync();assert.equal(shown.length,1);
 permission="denied";rows[0].id="3";await s.sync();assert.equal(shown.length,1);
 permission="granted";rows[0].id="4";rows[0].settings.sound=true;await s.sync();assert.equal(shown.length,2);assert.equal(shown[1].silent,false);
 await s.report("SETTINGS_UNAVAILABLE");await s.report("SETTINGS_UNAVAILABLE");assert.equal(shown.length,3);
 s=createBrowserStatus(args);await s.sync();await s.report("SETTINGS_UNAVAILABLE");assert.equal(shown.length,3);
 await s.clearFault();assert.equal(terminalEvent({id:"x",phase:"WAITING"}),null);
});
test("T09 native panel and standalone open only through direct call; appearance merges defaults",async()=>{
 const calls=[],browser={sidePanel:{open:async x=>calls.push(x)},tabs:{create:async x=>calls.push(x)},runtime:{getURL:x=>"chrome-extension://test/"+x}};
 await openNativePanel(browser,7);await openStandalone(browser);assert.deepEqual(calls,[{windowId:7},{url:"chrome-extension://test/src/ui/popup.html"}]);
 await assert.rejects(openNativePanel({},7),/PANEL_UNAVAILABLE/);
 const map={},area={async get(k){return Object.hasOwn(map,k)?{[k]:structuredClone(map[k])}:{}},async set(v){Object.assign(map,structuredClone(v))}};
 const store=createSettingsStore(area),prefs=defaultData().preferences;
 await store.savePreferences({...prefs,defaults:{...prefs.defaults,turnLimit:999}});
 const result=await store.saveAppearance({language:"en",theme:"dark",fontScale:1.5,compact:true,visualNotifications:false});
 assert.equal(result.data.preferences.defaults.turnLimit,999);assert.equal(result.data.preferences.language,"en");
 assert.equal((await createSettingsStore(area).read()).data.preferences.fontScale,1.5);
});

test("T09 separate extension page authorization and appearance partial updates",async()=>{
 const url="chrome-extension://test/src/ui/popup.html",message={version:1,type:"ui.settings.read"},sender={id:"test",url,tab:{id:1,url}};
 assert.equal(parseRequest(message,sender,"test",[url]).ok,true);
 assert.equal(parseRequest(message,{...sender,url:"https://chatgpt.com/"},"test",[url]).ok,false);
 assert.equal(parseRequest(message,{...sender,tab:{id:1,url:"https://chatgpt.com/"}},"test",[url]).ok,false);
 const db={},area={async get(k){return Object.hasOwn(db,k)?{[k]:structuredClone(db[k])}:{}},async set(v){Object.assign(db,structuredClone(v))}};
 const store=createSettingsStore(area);
 await Promise.all([store.saveAppearance({theme:"dark"}),store.saveAppearance({language:"en"})]);
 const prefs=(await store.read()).data.preferences;assert.equal(prefs.theme,"dark");assert.equal(prefs.language,"en");
 await assert.rejects(store.saveAppearance({defaults:{}}),/INVALID_RECORD/);
});

test("T10 sender context rejects foreign origin, nested frames and mismatched tab",()=>{
 const url="chrome-extension://test/src/ui/popup.html",m={version:1,type:"ui.settings.read"},s={id:"test",url,origin:"chrome-extension://test",frameId:0};
 assert.equal(parseRequest(m,s,"test",[url]).ok,true);
 assert.equal(parseRequest(m,{...s,frameId:2},"test",[url]).error,"UNAUTHORIZED");
 assert.equal(parseRequest(m,{...s,origin:"https://chatgpt.com"},"test",[url]).error,"UNAUTHORIZED");
 assert.equal(parseRequest(m,{...s,tab:{url:"https://chatgpt.com/"}},"test",[url]).error,"UNAUTHORIZED");
});

test("T09 notification attempts require verified dedup write, including lost acknowledgement",async()=>{
 const data=defaultData(),db={},shown=[];let mode="drop";
 const area={async get(k){return {[k]:structuredClone(db[k])}},async set(v){if(mode==="drop")return;Object.assign(db,structuredClone(v));if(mode==="ack")throw Error("lost ack")}};
 const args={area,store:{async read(){return {data}}},sessions:{async list(){return [{chatKey:"a",id:"one",phase:"COMPLETE",settings:{sound:true}}]}},action:{async setBadgeBackgroundColor(){},async setBadgeText(){},async setTitle(){}},notifications:{async getPermissionLevel(){return "granted"},async create(x){shown.push(x)}}};
 await createBrowserStatus(args).sync();assert.equal(shown.length,0);
 mode="ack";await createBrowserStatus(args).sync();assert.equal(shown.length,1);
 mode="ok";await createBrowserStatus(args).sync();assert.equal(shown.length,1);
});

test("R08 safety-latched checkpoints are not shown as active or resumable in toolbar badge",()=>{
 const rows=[{phase:"READY",halted:true},{phase:"WAITING",halted:true},{phase:"AWAITING_EVIDENCE",halted:true},{phase:"PAUSED",halted:true},{phase:"INTERVENTION_REQUIRED",halted:true},{phase:"COMPLETE",halted:true},{phase:"STOPPED",halted:true}];
 const state=badgeState(rows,"en");
 assert.equal(state.text,"!");
 assert.deepEqual(state.counts,{intervention:5,active:0,paused:0});
 assert.match(state.title,/Attention: 5 · Active: 0 · Paused: 0/);
 assert.equal(badgeState(rows.slice(-2)).text,"");
 assert.deepEqual(badgeState([{phase:"READY",halted:false},{phase:"PAUSED",halted:false}]).counts,{intervention:0,active:1,paused:1});
});
