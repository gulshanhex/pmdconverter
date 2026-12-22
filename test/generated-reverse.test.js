import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,readdirSync} from 'node:fs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {blankPublication,openTemplate} from '../src/lib/pmd/cfb.js';
import {imagePublication} from '../src/lib/pmd/image-publication.js';
import {computePlacementAndMargins} from '../src/lib/pmd/geometry.js';
import {encodeTiff} from '../src/lib/image/tiff.js';
import {parseGeneratedPmd,UnsupportedGeneratedPmdError,InvalidGeneratedPmdError} from '../src/reverse/generated-pmd.js';

const root=new URL('../public/assets/templates/',import.meta.url),read=n=>readFileSync(new URL(n,root));
const layout=read('image-layout.bin');
function paint(w=200,h=283){
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
 ctx.fillStyle='#123456';ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#eec823';ctx.fillRect(2,3,w/2,h/2);
 ctx.fillStyle='#a31163';ctx.fillRect(w/2,h/2,w/2,h/2);
 return {canvas,data:ctx.getImageData(0,0,w,h)};
}
function write({mode='uniform',width=11906,height=16838,painted=paint()}={}){
 const {canvas,data}=painted;
 return imagePublication(layout,{width,height,pixelsWide:data.width,pixelsHigh:data.height,
 tiff:encodeTiff(data,144),jpeg:canvas.toBuffer('image/jpeg'),placementMode:mode});
}
test('all 22 raw and committed blank presets are accepted at exact native dimensions',()=>{
 const files=readdirSync(root).filter(f=>f.endsWith('.pmd'));assert.equal(files.length,22);
 for(const file of files){for(const input of [read(file),blankPublication(read(file))]){
  const {payload}=openTemplate(input),v=new DataView(payload.buffer,payload.byteOffset,payload.byteLength);
  const s=v.getUint32(v.getUint32(48,true)+4,true);
  const width=(v.getInt16(s+66,true)-v.getInt16(s+62,true))/20;
  const height=(v.getInt16(s+68,true)-v.getInt16(s+64,true))/20;
  const {pages}=parseGeneratedPmd(input);
  assert.equal(pages.length,1,file);assert.equal(pages[0].widthPt,width,file);assert.equal(pages[0].heightPt,height,file);
  assert.doesNotMatch(pages[0].svg,/<image/);
 }}
});
test('real generated JPEG/TIFF in all placement modes and portrait/landscape use exact image box and lossless PNG pixels',async()=>{
 const source=paint(),{payload}=openTemplate(layout),d=new DataView(payload.buffer,payload.byteOffset,payload.byteLength),getRect=p=>Array.from({length:4},(_,i)=>d.getInt16(p+i*2,true));
 const bounds={ref:getRect(1344+62),shape:getRect(26880+6)};
 for(const [width,height]of [[11906,16838],[15840,12240],[2160,1440]])for(const mode of ['full','uniform','template','margins']){
  const input=write({mode,width,height,painted:source});
  const result=parseGeneratedPmd(input),{svg,widthPt,heightPt}=result.pages[0];
  assert.equal(widthPt,width/20);assert.equal(heightPt,height/20);
  assert.match(result.warnings[0],/flattened/i);
  const [l,t,r,b]=computePlacementAndMargins(bounds,width,height,mode).imageBox;
  assert.ok(svg.includes('<image x="'+l/20+'" y="'+(t+Math.ceil(height/2))/20+'" width="'+(r-l)/20+'" height="'+(b-t)/20+'"'));
  const png=Buffer.from(svg.match(/href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/)[1],'base64'),decoded=await loadImage(png),canvas=createCanvas(source.data.width,source.data.height),ctx=canvas.getContext('2d');
  ctx.drawImage(decoded,0,0);assert.deepEqual(ctx.getImageData(0,0,canvas.width,canvas.height).data,source.data.data);
 }
});
test('recognition rejects unrelated and modified content instead of silently claiming blank',()=>{
 assert.throws(()=>parseGeneratedPmd(new Uint8Array(2048)),UnsupportedGeneratedPmdError);
 assert.throws(()=>parseGeneratedPmd(layout),InvalidGeneratedPmdError);
 const raw=blankPublication(read('01-blank-a4-portrait.pmd'));const payloadStart=(new DataView(raw.buffer).getUint32(44,true)+2)*512;
 const changed=raw.slice();changed[payloadStart+4000]^=1;assert.throws(()=>parseGeneratedPmd(changed),UnsupportedGeneratedPmdError);
});
test('malformed compound files and malformed generated records fail in bounded time',()=>{
 const p=write(),v=new DataView(p.buffer),start=(v.getUint32(44,true)+2)*512;
 const modify=fn=>{let b=p.slice();fn(new DataView(b.buffer),b);return b;};
 assert.throws(()=>parseGeneratedPmd(p.subarray(0,p.length-1)),InvalidGeneratedPmdError);
 assert.throws(()=>parseGeneratedPmd(modify(v=>v.setUint32(1024+(start/512-1)*4,start/512-1,true))),InvalidGeneratedPmdError);
 assert.throws(()=>parseGeneratedPmd(modify(v=>v.setUint32(start+48,0xfffffff0,true))),InvalidGeneratedPmdError);
 const table=v.getUint32(start+48,true),tiffDesc=v.getUint32(start+table+21*16+4,true);
 assert.throws(()=>parseGeneratedPmd(modify(v=>v.setUint32(start+tiffDesc+4,0xffffffff,true))),InvalidGeneratedPmdError);
 assert.throws(()=>parseGeneratedPmd(modify((v,b)=>{const at=v.getUint32(start+tiffDesc+4,true);b[start+at]=0;})),InvalidGeneratedPmdError);
});

test('native 6.0 marker dispatches to native reader before generated-only stream allocation checks',()=>{
 const p=write(),v=new DataView(p.buffer),start=(v.getUint32(44,true)+2)*512;
 p.set([0x4d,0x50,0x00,0x06],start+108);
 assert.throws(()=>parseGeneratedPmd(p),UnsupportedGeneratedPmdError);
});
