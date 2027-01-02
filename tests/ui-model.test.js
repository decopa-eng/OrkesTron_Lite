import test from "node:test";
import assert from "node:assert/strict";
import {applySurface} from "../src/ui/presentation.js";
import {groupRows,filterRows,filterCommands,needsAttention,pruneSelection,positiveInteger,sessionPhase,canStart} from "../src/ui/model.js";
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
