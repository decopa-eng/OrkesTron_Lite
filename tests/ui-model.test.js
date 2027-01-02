import test from "node:test";
import assert from "node:assert/strict";
import {applySurface,configureWindowTools,openNativePanel,openStandalone} from "../src/ui/presentation.js";
import {groupRows,filterRows,filterCommands,needsAttention,pruneSelection,positiveInteger,sessionPhase,sessionVisual,sessionOverview,sessionDetailMetrics,recordedSessionCount,canStart} from "../src/ui/model.js";
const row=(tabId,chatKey,title,extra={})=>({tabId,chatKey,title,active:false,favorite:false,settings:{mode:"manual"},...extra});
test("T08 grouping, priority, duplicate views and unknown targets",()=>{
 const rows=groupRows({rows:[row(1,"a","Same"),row(2,"b","Same"),row(3,"a","Active",{active:true}),row(4,null,"Unknown"),row(5,"c","Favorite",{favorite:true}),row(6,"d","Complete")],sessions:[{chatKey:"b",phase:"INTERVENTION_REQUIRED"},{chatKey:"a",phase:"READY"},{chatKey:"d",phase:"COMPLETE"}]});
 assert.deepEqual(rows.map(x=>x.key),["b","a","c","d","tab:4"]);assert.equal(rows[1].views,2);assert.equal(rows[1].tabId,3);
 assert.equal(canStart(rows[4]),false);assert.equal(canStart(rows[0]),false);assert.equal(canStart(rows[2]),true);
});
test("T08 filtered selection, stale target and large valid limits",()=>{
 const rows=groupRows({rows:[row(1,"a","Alpha"),row(2,"b","Beta"),row(3,null,"Alpha")],sessions:[]});
 assert.deepEqual([...pruneSelection(new Set(["a","b","tab:3","gone"]),filterRows(rows,"alpha"))],["a"]);
 for(const n of [1,49,50,51,1000,Number.MAX_SAFE_INTEGER])assert.equal(positiveInteger(String(n)),n);
 for(const x of ["","0","-1","1.5","1e3","9007199254740992"])assert.throws(()=>positiveInteger(x),/INVALID_NUMBER/);
 assert.equal(sessionPhase(rows[0]),"IDLE");
});

test("R07 incomplete imported rollover cannot look ready to start",()=>{
 const r=row(1,"a","Alpha",{settings:{mode:"manual",rollover:{enabled:true}}});
 assert.equal(canStart(r),false);
 assert.equal(canStart({...r,settings:{...r.settings,rollover:{enabled:false}}}),true);
});

test("R07 manual rollover capability is explicit, auto method stays blocked",()=>{const r=row(1,"a","Alpha",{settings:{mode:"manual",rollover:{enabled:true,method:"confirm"}}});assert.equal(canStart(r),false);assert.equal(canStart(r,true),true);assert.equal(canStart({...r,settings:{...r.settings,rollover:{enabled:true,method:"auto"}}},true),false)});

test("R08 matching session scope takes priority over active duplicate",()=>{
 const matching=row(1,"a","Normal",{scopeMatchesSession:true}),foreign=row(2,"a","Project",{scopeMatchesSession:false,active:true});
 for(const rows of [[matching,foreign],[foreign,matching]]){
  const [r]=groupRows({rows,sessions:[{chatKey:"a",phase:"READY"}]});
  assert.equal(r.tabId,1);assert.equal(r.views,2);assert.equal(r.scopeMatchesSession,true);
 }
 assert.equal(groupRows({rows:[foreign],sessions:[{chatKey:"a",phase:"PAUSED"}]})[0].scopeMatchesSession,false);
});

 test("R09 status filters distinguish local activity, attention and favorites without leaking hidden selection",()=>{
 const rows=groupRows({rows:[row(1,"ready","Alpha"),row(2,"foreign","Alpha project",{scopeMatchesSession:false,active:true}),row(3,"halted","Halted"),row(4,"paused","Paused",{favorite:true}),row(5,null,"Unknown"),row(6,"sleep","Sleeping",{status:"TAB_SUSPENDED"})],sessions:[{chatKey:"ready",phase:"READY"},{chatKey:"foreign",phase:"READY"},{chatKey:"halted",phase:"WAITING",halted:true},{chatKey:"paused",phase:"PAUSED"}]});
 assert.deepEqual(filterRows(rows,"","active").map(r=>r.key),["ready"]);
 assert.deepEqual(filterRows(rows,"","attention").map(r=>r.key),["foreign","halted","sleep","tab:5"]);
 assert.deepEqual(filterRows(rows,"alpha","attention").map(r=>r.key),["foreign"]);
 assert.deepEqual(filterRows(rows,"","favorites").map(r=>r.key),["paused"]);
 assert.equal(needsAttention(rows.find(r=>r.key==="ready")),false);
 assert.deepEqual([...pruneSelection(new Set(["ready","foreign","halted"]),filterRows(rows,"","active"))],["ready"]);
 });

test("R09 command filters preserve catalog, use recent order and combine search",()=>{
 const lib={items:[{id:"OP-01",code:"ULTIMATE",name:"İş",kind:"builtin"},{id:"OP-02",code:"DEBUG",name:"Debug",kind:"builtin"},{id:"custom-a",name:"My command",kind:"custom"}],favorites:["OP-02","custom-a"],recent:["custom-a","OP-01"]};
 assert.deepEqual(filterCommands(lib,"","recent").map(c=>c.id),["custom-a","OP-01"]);
 assert.deepEqual(filterCommands(lib,"debug","favorites","en").map(c=>c.id),["OP-02"]);
 assert.deepEqual(filterCommands(lib,"iş","builtin","tr").map(c=>c.id),["OP-01"]);
 assert.deepEqual(filterCommands(lib,"","custom").map(c=>c.id),["custom-a"]);
 assert.equal(filterCommands(lib,"no-match").length,0);assert.equal(lib.items.length,3);
});

 test("R09 native action popup width is isolated to the actual popup view",()=>{
  const doc={documentElement:{dataset:{}}},self={},other={};
  const browser={extension:{getViews:options=>{assert.deepEqual(options,{type:"popup"});return [other,self]}}};
  assert.equal(applySurface(doc,browser,self),"popup");assert.equal(doc.documentElement.dataset.surface,"popup");
  assert.equal(applySurface(doc,browser,{}),"responsive");
  assert.equal(applySurface(doc,{},self),"responsive");
  assert.equal(applySurface(doc,{extension:{getViews(){throw Error("unsupported")}}},self),"responsive");
 });

test("R09 surface navigation offers alternatives only, never the current view",async()=>{
 const make=surface=>{const nodes=Object.fromEntries(["window-tools","open-panel","open-page"].map(id=>[id,{hidden:true}]));return {nodes,documentElement:{dataset:{surface}},getElementById:id=>nodes[id]}};
 for(const [surface,tab,expected] of [["popup",undefined,[false,false]],["responsive",undefined,[true,false]],["responsive",{id:2},[false,true]]]){
  const doc=make(surface);let reads=0;
  const browser={tabs:{async getCurrent(){reads++;return tab},async create(){}},sidePanel:{async open(){}},windows:{async getCurrent(){return {id:7}}}};
  const windowId=await configureWindowTools(doc,browser);
  assert.deepEqual([doc.nodes["open-panel"].hidden,doc.nodes["open-page"].hidden],expected);
  assert.equal(doc.nodes["window-tools"].hidden,false);assert.equal(windowId,expected[0]?null:7);assert.equal(reads,surface==="popup"?0:1);
 }
});
test("R09 surface navigation hides unsupported or unverified controls",async()=>{
 const make=surface=>{const nodes=Object.fromEntries(["window-tools","open-panel","open-page"].map(id=>[id,{hidden:true}]));return {nodes,documentElement:{dataset:{surface}},getElementById:id=>nodes[id]}};
 const page=make("responsive");await configureWindowTools(page,{tabs:{getCurrent:async()=>({id:2}),create:async()=>{}}});assert.equal(page.nodes["window-tools"].hidden,true);
 const popup=make("popup");await configureWindowTools(popup,{tabs:{create:async()=>{}},sidePanel:{open:async()=>{}},windows:{getCurrent:async()=>{throw Error("gone")}}});assert.equal(popup.nodes["open-panel"].hidden,true);assert.equal(popup.nodes["open-page"].hidden,false);
 const unknown=make("responsive");await configureWindowTools(unknown,{tabs:{getCurrent:async()=>{throw Error("unknown")},create:async()=>{}},sidePanel:{open:async()=>{}}});assert.equal(unknown.nodes["window-tools"].hidden,true);
 let native=null,standalone=null;const browser={sidePanel:{open:async v=>native=v},tabs:{create:async v=>standalone=v},runtime:{getURL:p=>"extension/"+p}};
 await openNativePanel(browser,7);await openStandalone(browser);assert.deepEqual(native,{windowId:7});assert.deepEqual(standalone,{url:"extension/src/ui/popup.html"});
});

test("ORBIT local session visuals do not imply delivery for absent, uncertain or malformed records",()=>{
 const base={chatKey:"a",scopeMatchesSession:true,session:{phase:"READY",count:0,turnLimit:20}};
 assert.deepEqual(sessionVisual(base),{tone:"ready",progress:{count:0,limit:20}});
 for(const [phase,tone] of [["WAITING","waiting"],["AWAITING_EVIDENCE","waiting"],["PAUSED","waiting"],["STOPPED","neutral"],["COMPLETE","success"]])
  assert.deepEqual(sessionVisual({...base,session:{...base.session,phase,count:3}}),{tone,progress:{count:3,limit:20}});
 assert.deepEqual(sessionVisual({chatKey:"a"}),{tone:"neutral",progress:null});
 for(const row of [{...base,chatKey:null},{...base,scopeMatchesSession:false},{...base,status:"TAB_SUSPENDED"},{...base,session:{...base.session,halted:true}},{...base,session:{...base.session,phase:"INTERVENTION_REQUIRED"}}])
  assert.deepEqual(sessionVisual(row),{tone:"danger",progress:null});
 for(const patch of [{count:-1},{count:21},{count:"1"},{count:NaN},{turnLimit:0},{turnLimit:1.5},{phase:"UNKNOWN_STATE"}])
  assert.equal(sessionVisual({...base,session:{...base.session,...patch}}).progress,null);
});

test("ORBIT overview counts grouped local states only and never converts stale data into zero",()=>{
 const rows=groupRows({rows:[row(1,"a","A"),row(2,"a","A duplicate"),row(3,"b","B"),row(4,null,"Unknown"),row(5,"c","C",{scopeMatchesSession:false}),row(6,"d","D"),row(7,"e","E")],sessions:[{chatKey:"a",phase:"READY"},{chatKey:"b",phase:"WAITING"},{chatKey:"c",phase:"READY"},{chatKey:"d",phase:"PAUSED"},{chatKey:"e",phase:"READY",halted:true}]});
 assert.deepEqual(sessionOverview(rows,true),{active:2,attention:3});
 assert.deepEqual(sessionOverview([],true),{active:0,attention:0});
 for(const verified of [false,undefined,null,1])assert.equal(sessionOverview(rows,verified),null);
 assert.equal(sessionOverview(null,true),null);
});

test("ORBIT detail metrics expose only valid local records and never a stale wait",()=>{
 const base={chatKey:"a",scopeMatchesSession:true,session:{phase:"WAITING",count:2,turnLimit:20,remainingMs:1251}};
 assert.deepEqual(sessionDetailMetrics(base,true),{count:2,limit:20,current:true,remainingSeconds:2});
 for(const verified of [false,null,undefined])assert.deepEqual(sessionDetailMetrics(base,verified),{count:2,limit:20,current:false,remainingSeconds:null});
 for(const r of [{...base,scopeMatchesSession:false},{...base,status:"TAB_SUSPENDED"},{...base,session:{...base.session,halted:true}},{...base,session:{...base.session,phase:"INTERVENTION_REQUIRED"}}])
  assert.deepEqual(sessionDetailMetrics(r,true),{count:2,limit:20,current:false,remainingSeconds:null});
 for(const patch of [{remainingMs:0},{remainingMs:-1},{remainingMs:Infinity},{remainingMs:"10"},{phase:"READY"},{phase:"PAUSED"}])
  assert.equal(sessionDetailMetrics({...base,session:{...base.session,...patch}},true).remainingSeconds,null);
 for(const patch of [{count:-1},{count:21},{count:"2"},{turnLimit:0},{turnLimit:1.5}])
  assert.deepEqual(sessionDetailMetrics({...base,session:{...base.session,...patch}},true),{count:null,limit:null,current:false,remainingSeconds:null});
 assert.deepEqual(sessionDetailMetrics(undefined,true),{count:null,limit:null,current:false,remainingSeconds:null});
});

test("ORBIT list and detail use the same recorded count validation",()=>{
 for(const s of [{count:0,turnLimit:20},{count:20,turnLimit:20},{count:-1,turnLimit:20},{count:21,turnLimit:20},{count:"2",turnLimit:20},{count:1,turnLimit:0},{count:1,turnLimit:1.5},{count:NaN,turnLimit:20},undefined]){
  const valid=s&&Number.isSafeInteger(s.count)&&Number.isSafeInteger(s.turnLimit)&&s.count>=0&&s.turnLimit>0&&s.count<=s.turnLimit;
  const expected=valid?{count:s.count,limit:s.turnLimit}:null;
  assert.deepEqual(recordedSessionCount(s),expected);
  const row={chatKey:"a",session:s&&{...s,phase:"READY"}};
  assert.deepEqual(sessionVisual(row).progress,expected);
  const detail=sessionDetailMetrics(row,true);
  assert.deepEqual([detail.count,detail.limit],expected?[expected.count,expected.limit]:[null,null]);
 }
});
