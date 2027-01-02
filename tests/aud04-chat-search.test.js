import test from "node:test";
import assert from "node:assert/strict";
import {filterRows,pruneSelection} from "../src/ui/model.js";

const row=(key,title,extra={})=>({key,chatKey:key,title,...extra});

test("AUD-04: English chat search matches uppercase I in either direction",()=>{
 const rows=[row("a","ITEM"),row("b","item"),row("c","other")];
 assert.deepEqual(filterRows(rows,"item","all","en"),rows.slice(0,2));
 assert.deepEqual(filterRows(rows,"ITEM","all","en"),rows.slice(0,2));
});

test("AUD-04: Turkish chat search retains dotted and dotless I distinction",()=>{
 const rows=[row("a","İŞ"),row("b","IŞIK"),row("c","iş")];
 assert.deepEqual(filterRows(rows,"iş","all","tr"),[rows[0],rows[2]]);
 assert.deepEqual(filterRows(rows,"ışık"),[rows[1]]);
});

test("AUD-04: localized search retains filters and prunes hidden selections",()=>{
 const rows=[row("a","ITEM",{favorite:true}),row("b","item"),row("c","OTHER",{favorite:true})];
 const visible=filterRows(rows," item ","favorites","en");
 assert.deepEqual(visible,[rows[0]]);
 assert.deepEqual([...pruneSelection(new Set(["a","b","c"]),visible)],["a"]);
});
