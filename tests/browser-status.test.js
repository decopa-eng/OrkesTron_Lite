import test from "node:test";
import assert from "node:assert/strict";
import {badgeState,terminalEvent,createBrowserStatus} from "../src/services/browser-status.js";
import {openNativePanel,openStandalone} from "../src/ui/presentation.js";
import {defaultData} from "../src/core/settings-schema.js";
import {createSettingsStore} from "../src/services/settings-store.js";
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
