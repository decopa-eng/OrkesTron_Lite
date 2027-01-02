import test from "node:test";
import assert from "node:assert/strict";
import {filterCommands} from "../src/ui/model.js";
const library={items:[{id:"OP-01",code:"ULTIMATE",name:"En kapsamlı",kind:"builtin"},{id:"custom-item",name:"İş",kind:"custom"},{id:"OP-02",code:"DEBUG",name:"Hata giderme",kind:"builtin"}],favorites:["OP-01"],recent:["custom-item","OP-01"]};
const ids=(query,filter="all",language="tr")=>filterCommands(library,query,filter,language).map(c=>c.id);
test("AUD-04 command code matching is independent of display language",()=>{
 for(const language of ["tr","en"])for(const query of ["ultimate","ULTIMATE"," Ultimate "])assert.deepEqual(ids(query,"builtin",language),["OP-01"]);
});
test("AUD-04 command identifiers are ASCII case insensitive in Turkish",()=>{
 assert.deepEqual(ids("CUSTOM-ITEM","custom"),["custom-item"]);
 assert.deepEqual(ids("op-01","favorites"),["OP-01"]);
});
test("AUD-04 localized names and recent ordering remain intact",()=>{
 assert.deepEqual(ids("iş","custom"),["custom-item"]);
 assert.deepEqual(ids("ış","custom"),[]);
 assert.deepEqual(ids("","recent"),["custom-item","OP-01"]);
 assert.equal(library.items.length,3);
});
