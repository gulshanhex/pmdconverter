import {blankSignatures,ranges,prefixLength,prefixHash,entriesHash,metadataHash} from './generated-signatures.js';
import {encodeTiff} from '../lib/image/tiff.js';

export class UnsupportedGeneratedPmdError extends Error {
  constructor(message) { super(message); this.name='UnsupportedGeneratedPmdError';this.code='UNSUPPORTED_GENERATED_PMD'; }
}
export class InvalidGeneratedPmdError extends Error {
  constructor(message) { super(message);this.name='InvalidGeneratedPmdError';this.code='INVALID_GENERATED_PMD'; }
}
const unsupported = m => {throw new UnsupportedGeneratedPmdError(m);};
const invalid = m => {throw new InvalidGeneratedPmdError(m);};
const dv = b => new DataView(b.buffer,b.byteOffset,b.byteLength);
const same=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);
const be=(b,o,v)=>dv(b).setUint32(o,v,false);
const FREE=0xffffffff,END=0xfffffffe,FAT=0xfffffffd,SECTOR=512;
const MAX_FILE=8*1024*1024,MAX_PIXELS=2_400_000;

// Synchronous SHA-256 for small known-template fingerprints without a Node-only dependency.
const K=Uint32Array.from([
0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
const rot=(v,n)=>(v>>>n)|(v<<(32-n));
function hash(b){
 const padded=new Uint8Array(Math.ceil((b.length+9)/64)*64);padded.set(b);padded[b.length]=128;
 be(padded,padded.length-4,b.length*8);const v=dv(padded),w=new Uint32Array(64);
 const state=Uint32Array.from([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
 for(let p=0;p<padded.length;p+=64){
  for(let i=0;i<16;i++)w[i]=v.getUint32(p+i*4,false);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=w[i-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[i-7]+(rot(b,17)^rot(b,19)^(b>>>10));}
  let [a,b,c,d,e,f,g,h]=state;
  for(let i=0;i<64;i++){const t1=(h+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c)))>>>0;h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
  [a,b,c,d,e,f,g,h].forEach((x,i)=>state[i]+=x);
 }
 return Array.from(state,x=>x.toString(16).padStart(8,'0')).join('');
}

/** Strictly parse the single regular PageMaker stream in our CFB v3 outputs. Other valid CFB layouts fall through to the native reader. */
function extract(bytes){
 if(!(bytes instanceof Uint8Array))invalid('Expected Uint8Array PMD bytes.');
 if(!same(bytes.subarray(0,8),[0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1]))unsupported('Not a generated PageMaker compound document.');
 if(bytes.length<1024 || bytes.length%SECTOR)invalid('Truncated compound document.');
 if(bytes.length>MAX_FILE)unsupported('Outside generated PageMaker stream size limit.');
 const h=dv(bytes);
 if(h.getUint16(26,true)!==3 || h.getUint16(30,true)!==9 || h.getUint16(32,true)!==6 || h.getUint16(28,true)!==0xfffe)unsupported('Different compound document layout.');
 const nFat=h.getUint32(44,true),n=(bytes.length/SECTOR)-1;
 if(!nFat||nFat>109||h.getUint32(72,true)!==0||h.getUint32(64,true)!==0)unsupported('Different compound allocation layout.');
 const block=id=>{if(id>=n)invalid('Out-of-range compound sector.');return bytes.subarray((id+1)*SECTOR,(id+2)*SECTOR);};
 const used=new Set();const fat=new Uint32Array(nFat*128);
 for(let i=0;i<nFat;i++){const id=h.getUint32(76+4*i,true);if(used.has(id))invalid('Repeated FAT sector.');used.add(id);const v=dv(block(id));for(let j=0;j<128;j++)fat[i*128+j]=v.getUint32(j*4,true);}
 if(fat.length<n)invalid('Truncated FAT.');
 for(const id of used)if(fat[id]!==FAT)invalid('Invalid FAT allocation.');
 const dirId=h.getUint32(48,true);
 if(used.has(dirId))invalid('Directory overlaps FAT.');
 const dir=block(dirId),d=dv(dir);used.add(dirId);
 if(fat[dirId]!==END)unsupported('Multiple compound directory sectors.');
 const name=(offset,s)=>d.getUint16(offset+64,true)===(s.length+1)*2&&Array.from(s).every((c,i)=>d.getUint16(offset+i*2,true)===c.charCodeAt(0))&&d.getUint16(offset+s.length*2,true)===0;
 if(!name(0,'Root Entry')||d.getUint8(66)!==5||!name(128,'PageMaker')||d.getUint8(194)!==2||d.getUint8(322)!==0||d.getUint8(450)!==0)unsupported('Different PageMaker stream directory.');
 if(d.getUint32(76,true)!==1||d.getUint32(116,true)!==END||d.getUint32(120,true)!==0||d.getUint32(124,true)!==0||d.getUint32(252,true)!==0)unsupported('Different storage layout.');
 const size=d.getUint32(248,true);
 if(size<4096||size>bytes.length)invalid('Invalid PageMaker stream size.');
 const out=new Uint8Array(size);
 let id=d.getUint32(244,true);
 // PageMaker 6.0 can allocate its regular stream differently from our 7.x
 // writer. Hand off the verified native version marker before applying the
 // generated-only chain-length invariant; never bypass the native decoder.
 const first=block(id);
 if(same(first.subarray(108,112),[0x4d,0x50,0x00,0x06]))unsupported('Native PageMaker 6.0 stream.');
 for(let p=0;p<size;p+=SECTOR){if(used.has(id))invalid('Repeated or overlapping stream sector.');const s=block(id);used.add(id);out.set(s.subarray(0,size-p),p);id=fat[id];}
 if(id!==END)invalid('Incorrect compound stream length.');
 // Writer has no other regular allocations. Do not quietly ignore extra live data.
 for(let i=0;i<n;i++)if(!used.has(i)&&fat[i]!==FREE)unsupported('Extra compound allocation.');
 return out;
}

function concat(parts){const out=new Uint8Array(parts.reduce((n,b)=>n+b.length,0));let offset=0;for(const b of parts){out.set(b,offset);offset+=b.length;}return out;}
const CRC=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);return i>>>0;});
function chunk(name,data){const b=new Uint8Array(data.length+12);be(b,0,data.length);b.set(Array.from(name,c=>c.charCodeAt(0)),4);b.set(data,8);let crc=0xffffffff;for(let i=4;i<b.length-4;i++)crc=(crc>>>8)^CRC[(crc^b[i])&255];be(b,b.length-4,crc^0xffffffff);return b;}
function png(rgb,w,h){
 const scan=new Uint8Array((w*3+1)*h);
 for(let y=0;y<h;y++)scan.set(rgb.subarray(y*w*3,(y+1)*w*3),y*(w*3+1)+1);
 const blocks=[new Uint8Array([0x78,0x01])];let a=1,b=0;
 for(let p=0;p<scan.length;p+=65535){const sub=scan.subarray(p,p+65535),n=sub.length;blocks.push(new Uint8Array([p+n===scan.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255]),sub);for(const byte of sub){a=(a+byte)%65521;b=(b+a)%65521;}}
 const adler=new Uint8Array(4);be(adler,0,(b<<16)|a);blocks.push(adler);
 const ihdr=new Uint8Array(13);be(ihdr,0,w);be(ihdr,4,h);ihdr.set([8,2,0,0,0],8);
 return concat([new Uint8Array([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',concat(blocks)),chunk('IEND',new Uint8Array())]);
}
function base64(bytes){
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let result='',part='';
 for(let i=0;i<bytes.length;i+=3){const a=bytes[i],b=bytes[i+1]||0,c=bytes[i+2]||0;part+=alphabet[a>>2]+alphabet[((a&3)<<4)|(b>>4)]+(i+1<bytes.length?alphabet[((b&15)<<2)|(c>>6)]:'=')+(i+2<bytes.length?alphabet[c&63]:'=');if(part.length>=16384){result+=part;part='';}}
 return result+part;
}
function validJpeg(j,w,h){
 if(j.length<20||j[0]!==255||j[1]!==216||j[j.length-2]!==255||j[j.length-1]!==217)invalid('Malformed embedded JPEG.');
 // JPEG isn't rendered, but dimensions/headers must agree with the writer.
 let found=false;
 for(let p=2;p<j.length;){if(j[p++]!==255)invalid('Malformed JPEG marker.');while(j[p]===255)p++;let marker=j[p++];if(marker===218){if(!found)invalid('Missing JPEG frame.');return;}if(p+2>j.length)invalid('Truncated JPEG marker.');let len=(j[p]<<8)|j[p+1];if(len<2||p+len>j.length)invalid('Truncated JPEG segment.');if(marker===192||marker===193||marker===194){if(len<8||((j[p+3]<<8)|j[p+4])!==h||((j[p+5]<<8)|j[p+6])!==w)invalid('JPEG dimensions differ from publication.');found=true;}p+=len;}
 invalid('Incomplete embedded JPEG.');
}
function tiffToPng(t,w,h){
 if(!w||!h||w*h>MAX_PIXELS||t.length<8+w*h*3+160)invalid('Invalid raster dimensions.');
 const v=dv(t),ifd=v.getUint32(4,true),expected=(8+w*h*3+1)&~1;
 if(v.getUint16(0,true)!==0x4949||v.getUint16(2,true)!==42||ifd!==expected||ifd+2+13*12+4+22>t.length||v.getUint16(ifd,true)!==13)invalid('Unexpected embedded TIFF layout.');
 const resolution=ifd+2+13*12+4+6,dpi=v.getUint32(resolution,true);
 if(!dpi||dpi>10000)invalid('Invalid embedded image resolution.');
 // Reconstruct the exact supported TIFF writer format; prevents arbitrary IFD offsets,
 // unsupported compression, hidden strips, or truncated image data.
 const raw=t.subarray(8,8+w*h*3),rgba=new Uint8ClampedArray(w*h*4);
 for(let p=0,q=0;p<raw.length;p+=3,q+=4){rgba[q]=raw[p];rgba[q+1]=raw[p+1];rgba[q+2]=raw[p+2];rgba[q+3]=255;}
 if(!same(t,encodeTiff({width:w,height:h,data:rgba},dpi)))invalid('Invalid or unsupported embedded TIFF.');
 return png(raw,w,h);
}
const rect=(v,o)=>Array.from({length:4},(_,i)=>v.getInt16(o+2*i,true));
function pageGeometry(v,setup){
 const [l,t,r,b]=rect(v,setup+62);
 if(l!==0||r<=l||b<=t||t!==-Math.ceil((b-t)/2))invalid('Invalid generated page geometry.');
 return {widthPt:(r-l)/20,heightPt:(b-t)/20,top:t};
}
function pageSvg(w,h,body=''){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'pt" height="'+h+'pt" viewBox="0 0 '+w+' '+h+'" overflow="hidden"><rect width="100%" height="100%" fill="#ffffff"/>'+body+'</svg>';
}

/** Read our image-based exports or exact blank templates. Unsupported files must be dispatched to a genuine native format reader, never rendered as blank. */
export function parseGeneratedPmd(bytes){
 const p=extract(bytes),v=dv(p);
 if(blankSignatures.has(hash(p))){
  const table=v.getUint32(48,true),s=v.getUint32(table+4,true);
  const [l,t,r,b]=rect(v,s+62);if(r<=l||b<=t)invalid('Invalid blank template size.');
  const widthPt=(r-l)/20,heightPt=(b-t)/20;
  return {pages:[{svg:pageSvg(widthPt,heightPt),widthPt,heightPt}],warnings:[]};
 }
 if(p.length<prefixLength+512||v.getUint16(46,true)!==32)unsupported('Not a known generated PageMaker export.');
 const prefix=p.slice(0,prefixLength);
 for(const [start,n]of ranges)prefix.fill(0,start,start+n);
 if(hash(prefix)!==prefixHash)unsupported('PageMaker content does not match our generated image layout.');
 const table=v.getUint32(48,true);
 if(table%64||table<prefixLength||table+512>p.length||v.getUint32(68,true)!==table||v.getUint32(22,true)!==table+512||v.getUint32(26,true)!==table+512)invalid('Invalid generated record directory.');
 const entries=p.slice(table,table+512),e=dv(entries);
 const normalized=entries.slice();for(const i of [21,22,23])normalized.fill(0,i*16+2,i*16+8);
 if(hash(normalized)!==entriesHash)unsupported('Unknown or modified generated record directory.');
 const intervals=[];
 function region(start,n){if(!n||start%64||start<prefixLength||n>table-start)invalid('Invalid embedded data region.');intervals.push([start,start+n]);return p.subarray(start,start+n);}
 function chunks(i,terminal){const count=e.getUint16(i*16+2,true),start=e.getUint32(i*16+4,true);if(count<=Number(terminal)||count>200)invalid('Invalid image chunk count.');const c=dv(region(start,count*10));const parts=[];
  for(let j=0;j<count;j++){const pos=j*10,n=c.getUint16(pos+2,true),at=c.getUint32(pos+4,true);if(c.getUint8(pos)!==0||c.getUint8(pos+1)!==14||c.getUint16(pos+8,true)!==65535)invalid('Invalid image chunk descriptor.');
   if(terminal&&j===count-1){if(n||at)invalid('Invalid JPEG terminator.');continue;}
   if(!n||n>45056||((j<count-1-Number(terminal))&&n!==45056))invalid('Invalid image chunk size.');parts.push(region(at,n));}
  return concat(parts);
 }
 const tiff=chunks(21,false),jpeg=chunks(22,true);
 const metadata=region(e.getUint32(23*16+4,true),e.getUint16(23*16+2,true));
 if(hash(metadata)!==metadataHash||jpeg.length!==v.getUint32(972,true))invalid('Invalid image metadata.');
 intervals.sort((a,b)=>a[0]-b[0]);for(let i=1;i<intervals.length;i++)if(intervals[i][0]<intervals[i-1][1])invalid('Overlapping image data.');
 const {widthPt,heightPt,top}=pageGeometry(v,1344);
 const [l,t,r,b]=rect(v,26886),w=v.getUint16(26916,true),h=v.getUint16(26918,true);
 if(r<=l||b<=t||w!==v.getUint16(26924,true)||h!==v.getUint16(26926,true))invalid('Invalid generated image geometry.');
 validJpeg(jpeg,w,h);
 const pngBytes=tiffToPng(tiff,w,h);
 // Exact writer-defined image-box edges, including any original template placement distortion.
 // Root SVG clipping and white page preserve paper dimensions, margins, and image placement.
 const url='data:image/png;base64,'+base64(pngBytes);
 const body='<image x="'+l/20+'" y="'+(t-top)/20+'" width="'+(r-l)/20+'" height="'+(b-t)/20+'" preserveAspectRatio="none" href="'+url+'"/>';
 return {pages:[{svg:pageSvg(widthPt,heightPt,body),widthPt,heightPt}],warnings:['This image-based PMD contains a flattened page image. Original text and shapes cannot be recovered as separate editable objects.']};
}
