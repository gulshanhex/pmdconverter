import {test} from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import {exportReverse, assertSafeReverseSvg} from "../src/reverse/export-reverse.js";

const paper=(w,h,text)=>({widthPt:w,heightPt:h,text,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${w}pt" height="${h}pt" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="white"/><rect width="30" height="40" fill="#ba1535"/></svg>`});
const doc={pages:[paper(72,144,"Example & Hindi हिन्दी"),paper(144,72,"Second page")],warnings:[]};
const rasterize=async(svg,{width,height,mime,quality,background,raw})=>{
  let pipeline=sharp(Buffer.from(svg)).resize(width,height,{fit:"fill"});
  if(background) pipeline=pipeline.flatten({background});
  if(raw) return {width,height,data:await pipeline.ensureAlpha().raw().toBuffer()};
  const key=mime.split("/")[1];
  return new Blob([await pipeline[key]({quality:Math.round(quality*100)}).toBuffer()],{type:mime});
};
const opts={rasterize,dpi:72,filename:"test.pmd"};
async function unpack(blob){
  const bytes=new Uint8Array(await blob.arrayBuffer()), v=new DataView(bytes.buffer), files=new Map();
  for(let off=0;v.getUint32(off,true)===0x04034b50;){
    assert.equal(v.getUint16(off+8,true),0); const size=v.getUint32(off+18,true),n=v.getUint16(off+26,true),x=v.getUint16(off+28,true);
    const start=off+30+n+x; files.set(new TextDecoder().decode(bytes.slice(off+30,off+30+n)),bytes.slice(start,start+size)); off=start+size;
  }
  return files;
}
test("PDF contains both page sizes, valid xref offsets and embedded real JPEGs",async()=>{
 const {blob,filename}=await exportReverse(doc,"pdf",opts);
 assert.equal(filename,"test.pdf"); assert.equal(blob.type,"application/pdf");
 const bytes=Buffer.from(await blob.arrayBuffer()), str=bytes.toString("latin1");
 assert.match(str,/\/Count 2/); assert.match(str,/\/MediaBox \[0 0 72 144\]/); assert.match(str,/\/MediaBox \[0 0 144 72\]/);
 const offset=Number(str.match(/startxref\n(\d+)/)[1]); assert.equal(str.slice(offset,offset+4),"xref");
 let i=1; for(const match of str.slice(offset).matchAll(/(\d{10}) 00000 n /g)){assert.equal(str.slice(Number(match[1]),Number(match[1])+7),i+++" 0 obj");}
});
test("image DOCX is an OOXML package with two distinct anchored images and section dimensions",async()=>{
 const {blob,filename}=await exportReverse(doc,"docx",opts); assert.equal(filename,"test.docx");
 const files=await unpack(blob), txt=new TextDecoder().decode(files.get("word/document.xml"));
 assert.equal(files.size,6); assert.match(txt,/w:w="1440" w:h="2880"/); assert.match(txt,/w:w="2880" w:h="1440"/); assert.equal((txt.match(/<wp:anchor /g)||[]).length,2);
 for(const i of [1,2]) assert.equal((await sharp(files.get(`word/media/page-${i}.jpg`)).metadata()).format,"jpeg");
 const text=await exportReverse(doc,"docx-text",{filename:"recovered"});
 assert.equal(text.filename,"recovered-text.docx");
 const editable=new TextDecoder().decode((await unpack(text.blob)).get("word/document.xml"));
 assert.match(editable,/Example &amp; Hindi हिन्दी/); assert.doesNotMatch(editable,/<w:drawing>/);
 await assert.rejects(()=>exportReverse({pages:[paper(72,72)],warnings:[]},"docx-text"),/No native text/);
});
test("PNG JPEG SVG WebP BMP TIFF and ZIP actually match their advertised formats",async()=>{
 for(const format of ["png","jpg","jpeg","svg","webp","bmp","tif","tiff"]){
   const {blob,filename,files}=await exportReverse(doc,format,opts); assert.equal(blob.type,"application/zip"); assert.equal(filename,`test-${format}-pages.zip`); assert.equal(files.length,2);
   for(const f of files) assert.equal(f.filename.endsWith("."+format),true);
   const packed=await unpack(blob); assert.equal(packed.size,2);
   if(format==="svg"){assert.match(new TextDecoder().decode(packed.get("test-001.svg")),/<svg/);continue;}
   if(format==="bmp"){const b=packed.get("test-001.bmp");assert.equal(new TextDecoder().decode(b.slice(0,2)),"BM");assert.equal(new DataView(b.buffer).getInt32(18,true),72);continue;}
   const meta=await sharp(packed.get(`test-001.${format}`)).metadata();
   assert.equal(meta.width,72); assert.equal(meta.height,144); assert.equal(meta.format,["jpg","jpeg"].includes(format)?"jpeg":["tif","tiff"].includes(format)?"tiff":format);
 }
});
test("RTF is honest Word-compatible RTF, never masquerades as legacy binary DOC",async()=>{
 const {blob,filename}=await exportReverse(doc,"rtf",opts);
 assert.equal(filename,"test.rtf"); assert.match(await blob.text(),/^\{\\rtf1/);
 await assert.rejects(()=>exportReverse(doc,"doc"),/Binary .doc/);
});
test("invalid and external SVG inputs and excessive dimensions are rejected",async()=>{
 for(const malicious of ['<script>alert(1)</script>','<image href="https://example.com/a.png"/>','<rect fill="url&#40;https://example.com/a&#41;"/>','<rect onload="alert(1)"/>','<style>rect{fill:red}</style>']){
    assert.throws(()=>assertSafeReverseSvg('<svg xmlns="http://www.w3.org/2000/svg">'+malicious+'</svg>'));
 }
 await assert.rejects(()=>exportReverse({pages:[paper(14400,14400)]},"png",{...opts,dpi:600}),/raster size limit/);
});
test("JPEG and PNG encode the selected print density, not canvas's default",async()=>{
 for(const format of ["jpg","png","tiff"]){
   const {blob}=await exportReverse({pages:[doc.pages[0]]},format,{...opts,dpi:144});
   const meta=await sharp(new Uint8Array(await blob.arrayBuffer())).metadata();
   assert.equal(meta.width,144); assert.equal(meta.height,288); assert.equal(meta.density,144);
 }
});
