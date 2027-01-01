import test from "node:test";
import assert from "node:assert/strict";
import {buildPrompt,builderDefaults,builderOptions,prepareBuiltPrompt} from "../src/prompts/builder.js";
import {MAX_PROMPT_LENGTH} from "../src/prompts/validation.js";
import {createSettingsStore} from "../src/services/settings-store.js";
import {createCommandLibrary} from "../src/services/command-library.js";
import {createHandler} from "../src/services/messaging.js";
import {defaultSettings,verifiedChat} from "../src/core/settings-schema.js";
const identity={provider:"chatgpt",conversationId:"00000000-0000-0000-0000-000000000001",verified:true};
test("T05-01 deterministic task/depth/report matrix, ordering and opt-in principles",()=>{
 for(const language of ["tr","en"]){
  const base=builderDefaults(language),opts=builderOptions(language);
  assert.equal(opts.tasks.length,7);assert.equal(opts.depths.length,3);assert.equal(opts.reports.length,3);
  for(const task of opts.tasks)for(const depth of opts.depths)for(const report of opts.reports){
   const input={...base,task,depth,report};
   const result=buildPrompt(input);
   assert.deepEqual(buildPrompt({...input,principles:[...input.principles].reverse()}),result);
   assert.equal(new Set(result.text.split("\n\n")).size,result.text.split("\n\n").length);
   assert.ok(result.text.length<=MAX_PROMPT_LENGTH);
   assert.equal(buildPrompt({...input,principles:[]}).appliedPrinciples.length,0);
  }
  for(const principle of opts.principles){
   const empty=buildPrompt({...base,principles:[]});
   const selected=buildPrompt({...base,principles:[principle]});
   assert.ok(selected.text!==empty.text);
   assert.deepEqual(selected.appliedPrinciples,[principle]);
  }
  const reset=builderDefaults(language);reset.principles.pop();
  assert.equal(builderDefaults(language).principles.length,opts.principles.length);
 }
});
test("T05-02 read-only profiles omit incompatible directives and retain extra verbatim",()=>{
 for(const language of ["tr","en"])for(const task of ["audit","research"]){
  const config={...builderDefaults(language),task,extra:"  Türkçe 😀\r\nKeep exactly.\n"};
  const r=buildPrompt(config);
  assert.equal(r.readOnly,true);
  assert.deepEqual(r.omittedPrinciples,["rootCause","finalProduct","necessaryTests","preserveWorking"]);
  assert.deepEqual(r.appliedPrinciples,["noRepetition","evidence"]);
  assert.equal(r.warnings.filter(x=>x.code==="READ_ONLY_PRINCIPLE_OMITTED").length,4);
  assert.ok(r.warnings.some(x=>x.code==="REVIEW_EXTRA_READ_ONLY"));
  assert.ok(r.text.endsWith(config.extra));
  assert.ok(!r.text.includes(language==="tr"?"Somut kusurları kök nedenleriyle gider.":"Fix confirmed defects at their root."));
  assert.ok(!r.text.includes(language==="tr"?"Yayını engelleyen gerekli işleri tamamla":"Complete necessary release-blocking work"));
  const noExtra=buildPrompt({...config,extra:"",principles:[]});
  assert.equal(noExtra.warnings.length,0);
 }
});
test("T05 strict config, explicit action and exact length limit",()=>{
 const base=builderDefaults(),p=buildPrompt(base);
 for(const invalid of [null,{...base,task:"__proto__"},{...base,language:"xx"},{...base,principles:["evidence","evidence"]},{...base,principles:["unknown"]},{...base,extra:42},{...base,send:true}]){
  assert.throws(()=>buildPrompt(invalid));
 }
 assert.throws(()=>prepareBuiltPrompt(base,p.text,false),/BUILDER_CONFIRMATION_REQUIRED/);
 assert.throws(()=>prepareBuiltPrompt(base,p.text+" ",true),/PREVIEW_MISMATCH/);
 assert.equal(prepareBuiltPrompt(base,p.text,true).text,p.text);
 const one=buildPrompt({...base,extra:"x"});
 const boundary="x".repeat(MAX_PROMPT_LENGTH-one.text.length+1);
 assert.equal(buildPrompt({...base,extra:boundary}).text.length,MAX_PROMPT_LENGTH);
 assert.throws(()=>buildPrompt({...base,extra:boundary+"x"}),/PROMPT_TOO_LONG/);
});
test("T05-03 integration: preview/reset/save/prepare, preserve checkpoint and default",async()=>{
 const map={};let id=0;
 const area={async get(k){return Object.hasOwn(map,k)?{[k]:structuredClone(map[k])}:{}},async set(v){Object.assign(map,structuredClone(v))}};
 const store=createSettingsStore(area),library=createCommandLibrary(store,{makeId:()=>String(++id)});
 await store.saveCheckpoint(identity,3,defaultSettings());
 const before=await store.read();
 const url="chrome-extension://test/src/ui/popup.html",sender={id:"test",url};
 const h=createHandler({storage:{read:async()=>undefined},provider:()=>({}),extensionId:"test",allowedUrls:[url],settingsStore:store,commandLibrary:library});
 const send=(type,extra={},who=sender)=>h({version:1,type,...extra},who);
 const initial=await send("ui.builder.defaults",{language:"tr"});
 assert.deepEqual(initial.data.config,builderDefaults());
 const config={...initial.data.config,task:"audit",extra:"  Ek 😀\r\n"};
 const preview=await send("ui.builder.preview",{config});assert.equal(preview.ok,true);
 const text=preview.data.text;
 assert.equal((await send("ui.builder.prepare",{config,text,confirmed:false})).error,"BUILDER_CONFIRMATION_REQUIRED");
 assert.equal((await send("ui.builder.save",{config,text:text+" ",name:"Denetim",confirmed:true})).error,"PREVIEW_MISMATCH");
 assert.equal((await send("ui.builder.prepare",{config,text,confirmed:true})).data.text,text);
 assert.deepEqual(await store.read(),before);
 const saved=await send("ui.builder.save",{config,text,name:"Denetim",confirmed:true});assert.equal(saved.ok,true);
 assert.equal((await library.preview(saved.data.id,"en","continue")).text,text);
 const after=await store.read();assert.equal(after.data.preferences.defaults.commandId,"OP-01");
 assert.deepEqual(after.data.checkpoints[verifiedChat(identity)],before.data.checkpoints[verifiedChat(identity)]);
 assert.equal((await send("ui.builder.preview",{config},{...sender,id:"foreign"})).error,"UNAUTHORIZED");
 assert.equal((await send("ui.builder.prepare",{config,text,confirmed:true,send:true})).error,"INVALID_REQUEST");
 assert.equal((await send("ui.builder.defaults",{language:"tr"})).data.config.task,"general");
 assert.equal((await library.preview("OP-01","tr","continue")).status,"READY");
});
