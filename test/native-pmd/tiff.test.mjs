import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeTiff } from '../../src/lib/image/tiff.js';
import { decodeNativeTiff } from '../../src/reverse/native-tiff.js';

test('baseline native TIFF decoder preserves RGB pixels in multiple strips', ()=>{
  const width=300,height=100;
  const data=new Uint8ClampedArray(width*height*4);
  for(let i=0;i<data.length;i+=4){
    data[i]=(i/4)%256;data[i+1]=Math.floor(i/4/width);data[i+2]=255-data[i];data[i+3]=255;
  }
  const encoded=encodeTiff({width,height,data},96);
  const decoded=decodeNativeTiff(encoded);
  assert.equal(decoded.width,width);assert.equal(decoded.height,height);
  assert.deepEqual(decoded.data,data);
  assert.throws(()=>decodeNativeTiff(encoded.slice(0,64)),/Truncated/);
  const view=new DataView(encoded.buffer);
  const ifd=view.getUint32(4,true);
  for(let i=0;i<view.getUint16(ifd,true);i++){
    const offset=ifd+2+i*12;
    if(view.getUint16(offset,true)===259){view.setUint16(offset+8,5,true);break;}
  }
  assert.throws(()=>decodeNativeTiff(encoded),/Unsupported TIFF compression/);
});
