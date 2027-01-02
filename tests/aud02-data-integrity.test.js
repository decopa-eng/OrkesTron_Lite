import test from "node:test";
import assert from "node:assert/strict";
import {validateData,defaultData,defaultSettings} from "../src/core/settings-schema.js";
import {buildPrompt,builderDefaults} from "../src/prompts/builder.js";
import {transferRecord} from "../src/core/rollover-transfer.js";
import {createSettingsStore,SETTINGS_KEY} from "../src/services/settings-store.js";
const k="chatgpt:00000000-0000-0000-0000-000000000001",other="chatgpt:00000000-0000-0000-0000-000000000002";
test("AUD-02 reject sparse persisted command collections",async()=>{
 const db={},store=createSettingsStore({async get(k){return {[k]:structuredClone(db[k])}},async set(v){Object.assign(db,structuredClone(v))}});
 await store.saveCommandData({commands:{},favoriteCommands:["OP-01"],recentCommands:[]});const before=await store.read();
 for(const field of ["favoriteCommands","recentCommands"])for(const bad of [Array(1),["OP-01",, "OP-02"]]){
  const data={...defaultData(),[field]:bad};assert.throws(()=>validateData(data),/INVALID_COLLECTION/);
  await assert.rejects(store.saveCommandData({commands:{},favoriteCommands:[],recentCommands:[],[field]:bad}),/INVALID_COLLECTION/);assert.deepEqual(await store.read(),before);
 }
});
test("AUD-02 reject sparse rollover history and exclusions",()=>{
 const cp={chatKey:k,count:0,segment:{index:2,startCount:0,activeMs:0},session:{phase:"PAUSED",reason:"NONE"},settings:defaultSettings()};
 assert.throws(()=>transferRecord({history:Array(1),scope:"normal",pending:null},cp),/INVALID_ROLLOVER/);
 assert.deepEqual(transferRecord({history:[other],scope:"normal",pending:null},cp).history,[other]);
 const pendingCp={...cp,segment:{index:1,startCount:0,activeMs:0},session:{phase:"PAUSED",reason:"ROLLOVER_PENDING"},settings:{...cp.settings,rollover:{...cp.settings.rollover,enabled:true}}};
 const pending={id:"operation",scope:"normal",excluded:[k,,other],count:0,index:1};
 assert.throws(()=>transferRecord({history:[],scope:"normal",pending},pendingCp),/INVALID_ROLLOVER/);
});
test("AUD-02 reject sparse builder principles rather than silently omit them",()=>{
 const d=builderDefaults();for(const p of [Array(1),["evidence",, "noRepetition"]])assert.throws(()=>buildPrompt({...d,principles:p}),/INVALID_BUILDER/);
 assert.deepEqual(buildPrompt({...d,principles:[]}).appliedPrinciples,[]);
});
test("AUD-02 readback rejects changed array length with identical enumerable keys",async()=>{
 let value,damage=false;const store=createSettingsStore({async get(k){return {[k]:structuredClone(value)}},async set(v){value=structuredClone(v[SETTINGS_KEY]);if(damage){damage=false;value.data.favoriteCommands.length++}}});
 await store.saveCommandData({commands:{},favoriteCommands:["OP-01"],recentCommands:[]});const before=await store.read();damage=true;
 await assert.rejects(store.saveCommandData({commands:{},favoriteCommands:["OP-02"],recentCommands:[]}),/WRITE_UNVERIFIED/);assert.deepEqual(await store.read(),before);
});
