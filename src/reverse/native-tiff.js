/** Decode a bounded subset of classic, unsigned, uncompressed chunky TIFF
 * previews emitted by libpagemaker. Unsupported variants fail explicitly;
 * caller omits only that graphic and exposes a warning.
 */
const MAX_PIXELS = 8_000_000;
export function decodeNativeTiff(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length<8 || bytes.length>24*1024*1024) throw Error('Unsupported TIFF length.');
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const little=bytes[0]===0x49&&bytes[1]===0x49;
  if(!little&&!(bytes[0]===0x4d&&bytes[1]===0x4d)) throw Error('Invalid TIFF byte order.');
  const check=(offset,length)=>{if(!Number.isSafeInteger(offset)||!Number.isSafeInteger(length)||offset<0||length<0||offset>bytes.length-length)throw Error('Truncated TIFF data.');};
  const u16=offset=>{check(offset,2);return view.getUint16(offset,little);};
  const u32=offset=>{check(offset,4);return view.getUint32(offset,little);};
  if(u16(2)!==42) throw Error('Unsupported TIFF header.');
  const ifd=u32(4),count=u16(ifd);
  if(count>512) throw Error('Too many TIFF fields.');
  check(ifd+2,count*12+4);
  const tags=new Map();
  const needed=new Set([256,257,258,259,262,273,274,277,278,279,284,317,338,339]);
  for(let i=0;i<count;i++){
    const o=ifd+2+i*12,tag=u16(o);
    if(!needed.has(tag))continue;
    const type=u16(o+2),n=u32(o+4),size=type===3?2:type===4?4:0;
    if(!size||!n||n>16000||tags.has(tag))throw Error('Invalid TIFF field.');
    const length=n*size,offset=length<=4?o+8:u32(o+8);
    check(offset,length);
    tags.set(tag,Array.from({length:n},(_,j)=>type===3?u16(offset+j*2):u32(offset+j*4)));
  }
  const one=(tag,fallback)=>tags.has(tag)?tags.get(tag)[0]:fallback;
  const width=one(256,0),height=one(257,0),samples=one(277,1),bits=tags.get(258)||[],photo=one(262,0),alpha=one(338,0);
  if(!width||!height||width>8192||height>8192||width*height>MAX_PIXELS)throw Error('TIFF preview is too large.');
  if(one(259,1)!==1||one(284,1)!==1||one(274,1)!==1||one(317,1)!==1||one(339,1)!==1||bits.length<samples||bits.some(x=>x!==8))throw Error('Unsupported TIFF compression or sample layout.');
  if(!((photo===2&&(samples===3||samples===4))||((photo===0||photo===1)&&samples===1)))throw Error('Unsupported TIFF color space.');
  if(samples===4&&![0,1,2].includes(alpha))throw Error('Unsupported TIFF extra sample.');
  const rows=one(278,height),offsets=tags.get(273)||[],sizes=tags.get(279)||[];
  if(!rows||offsets.length!==Math.ceil(height/rows)||sizes.length!==offsets.length)throw Error('Invalid TIFF strips.');
  const data=new Uint8ClampedArray(width*height*4);
  let row=0;
  for(let i=0;i<offsets.length;i++){
    const offset=offsets[i],stripRows=Math.min(rows,height-row),expected=stripRows*width*samples;
    if(sizes[i]!==expected)throw Error('Unexpected TIFF strip size.');
    check(offset,expected);
    for(let p=0;p<stripRows*width;p++){
      const s=offset+p*samples,d=(row*width+p)*4;
      if(photo===2){
        const a=samples===4&&alpha!==0?bytes[s+3]:255;
        for(let c=0;c<3;c++)data[d+c]=samples===4&&alpha===1?(a?Math.round(bytes[s+c]*255/a):0):bytes[s+c];
        data[d+3]=a;
      }else{
        const gray=photo===0?255-bytes[s]:bytes[s];
        data[d]=data[d+1]=data[d+2]=gray;data[d+3]=255;
      }
    }
    row+=stripRows;
  }
  return {width,height,data};
}

export function tiffPreviewToPng(href, pixelBudget) {
  const prefix='data:image/tiff;base64,';
  if(!href.toLowerCase().startsWith(prefix)||href.length>32*1024*1024)throw Error('Invalid TIFF preview.');
  const encoded=href.slice(prefix.length);
  if(!/^[a-z0-9+/=\s]+$/i.test(encoded))throw Error('Invalid TIFF preview encoding.');
  const binary=atob(encoded);
  const result=decodeNativeTiff(Uint8Array.from(binary,x=>x.charCodeAt(0)));
  if(result.width*result.height>pixelBudget)throw Error('TIFF page preview budget exceeded.');
  const canvas=document.createElement('canvas');
  canvas.width=result.width;canvas.height=result.height;
  try{
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('Canvas unavailable.');
    ctx.putImageData(new ImageData(result.data,result.width,result.height),0,0);
    const png=canvas.toDataURL('image/png');
    if(!png.startsWith('data:image/png;base64,'))throw Error('TIFF preview conversion failed.');
    return {href:png,pixels:result.width*result.height};
  }finally{canvas.width=canvas.height=1;}
}
