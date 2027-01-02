import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {inflateSync} from "node:zlib";
import {renderOrbitIcon} from "./fixtures/orbit-icon.mjs";

test("ORBIT raster master reproduces all four local icon sizes; existing manifest path remains",async()=>{
 for(const size of [16,32,48,128]){
  const path=size===48?"../src/ui/icon48.png":"../docs/ui/brand/orbit-"+size+".png";
  const data=await readFile(new URL(path,import.meta.url));
  assert.deepEqual(new Uint8Array(data),renderOrbitIcon(size));
  assert.equal(data.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
  assert.equal(data.readUInt32BE(16),size);assert.equal(data.readUInt32BE(20),size);
  assert.equal(data[24],8);assert.equal(data[25],6);
  const len=data.readUInt32BE(33);assert.equal(data.subarray(37,41).toString(),"IDAT");
  const pixels=inflateSync(data.subarray(41,41+len));assert.equal(pixels.length,size*(size*4+1));
  assert.equal(pixels[4],0,"transparent top corner");
  const center=Math.floor(size/2)*(size*4+1)+1+Math.floor(size/2)*4;
  assert.equal(pixels[center+3],255,"opaque center");
 }
 const manifest=JSON.parse(await readFile(new URL("../manifest.json",import.meta.url),"utf8"));
 assert.equal(manifest.icons["48"],"src/ui/icon48.png");assert.equal(manifest.action.default_icon["48"],"src/ui/icon48.png");
});
