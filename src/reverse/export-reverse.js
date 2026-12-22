import { buildZip } from "../features/converter/zip.js";
import { encodeTiff } from "../lib/image/tiff.js";

const utf8 = new TextEncoder();
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const FORMATS = new Set(["pdf", "docx", "docx-text", "rtf", "png", "jpg", "jpeg", "svg", "webp", "bmp", "tif", "tiff"]);
const xml = value => String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const entry = (filename, content) => ({ filename, bytes: typeof content === "string" ? utf8.encode(content) : content });
const num = value => Number(value.toFixed(5));
const asBytes = async blob => new Uint8Array(await blob.arrayBuffer());

function safeBase(value) {
  return String(value || "publication").replace(/\.(pmd|p65|pm6|pdf|docx?|rtf|png|jpe?g|svg|webp|bmp|tiff?)$/i, "").replace(/[^\p{L}\p{N}_. -]/gu, "_").replace(/^\.+|[ .]+$/g, "").slice(0, 100) || "publication";
}

/** The reverse parser emits internal SVG only. Reject active markup and any
 * external resource even if an untrusted caller bypasses that parser. */
export function assertSafeReverseSvg(svg) {
  if (typeof svg !== "string" || svg.length > 100_000_000 || !/^\s*(?:<\?xml\s[^?]*\?>\s*)?<svg(?:\s|>)/i.test(svg)) throw new Error("Invalid rendered page SVG.");
  if (/<!\s*(?:DOCTYPE|ENTITY)|<\?xml-stylesheet|<\s*\/?\s*(?:[\w.-]+:)?(?:script|foreignObject|iframe|object|embed|audio|video|link|set|animate\w*|style)\b/i.test(svg)) throw new Error("Rendered SVG contains unsupported active or external content.");
  // Decode numeric XML references in attributes before validating references.
  // DTDs are forbidden and therefore cannot introduce custom XML entities.
  for (const attribute of svg.matchAll(/\s([\w.:_-]+)\s*=\s*(["'])([\s\S]*?)\2/g)) {
    const name = attribute[1].toLowerCase();
    const value = attribute[3].replace(/&#(?:x([0-9a-f]+)|([0-9]+));/gi, (_, hex, decimal) => {
      const code = parseInt(hex || decimal, hex ? 16 : 10);
      if (!Number.isFinite(code) || code > 0x10ffff) throw new Error("Invalid SVG attribute.");
      return String.fromCodePoint(code);
    }).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    if (/^(?:on[a-z]+|src|xml:base)$/.test(name)) throw new Error("Rendered SVG contains unsupported active or external content.");
    if (/(?:^|:)href$/.test(name) && !/^(?:#[\w.:-]+|data:image\/(?:png|jpeg|jpg|webp|gif|bmp);base64,[a-z0-9+/=\s]+)$/i.test(value)) throw new Error("Rendered SVG contains an external link.");
    if (/^(?:style|fill|stroke|clip-path|filter|mask|marker(?:-start|-mid|-end)?|cursor)$/.test(name)) {
      if (/\\|@import|\/\*/i.test(value)) throw new Error("Unsupported SVG CSS syntax.");
      for (const match of value.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) {
        if (!/^#[\w.:-]+$/.test(match[2])) throw new Error("Rendered SVG contains an external CSS URL.");
      }
    }
  }
  return svg;
}

function pagePixels(page, dpi) {
  const width = Math.max(1, Math.round(page.widthPt * dpi / 72));
  const height = Math.max(1, Math.round(page.heightPt * dpi / 72));
  if (width > 16384 || height > 16384 || width * height > 24_000_000) throw new Error("This page exceeds the raster size limit at the selected DPI. Select a lower DPI.");
  return { width, height };
}

async function browserRasterize(svg, { width, height, mime, quality, background, raw }) {
  if (typeof document === "undefined" || typeof Image === "undefined") throw new Error("Raster export needs a browser or the rasterize adapter.");
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  const canvas = document.createElement("canvas");
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error("The rendered publication could not be decoded as an image."));
      image.src = url;
    });
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable.");
    if (background) { context.fillStyle = background; context.fillRect(0, 0, width, height); }
    context.drawImage(image, 0, 0, width, height);
    if (raw) return context.getImageData(0, 0, width, height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, quality));
    if (!blob || blob.type !== mime) throw new Error("Your browser does not support " + mime + " encoding.");
    return blob;
  } finally { URL.revokeObjectURL(url); canvas.width = canvas.height = 1; }
}

function encodeBmp({width, height, data}, dpi) {
  const stride = Math.ceil(width * 3 / 4) * 4;
  const out = new Uint8Array(54 + stride * height);
  const v = new DataView(out.buffer);
  v.setUint16(0, 0x4d42, true); v.setUint32(2, out.length, true); v.setUint32(10, 54, true);
  v.setUint32(14, 40, true); v.setInt32(18, width, true); v.setInt32(22, height, true);
  v.setUint16(26, 1, true); v.setUint16(28, 24, true); v.setUint32(34, stride * height, true);
  v.setInt32(38, Math.round(dpi / 0.0254), true); v.setInt32(42, Math.round(dpi / 0.0254), true);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const source = ((height - y - 1) * width + x) * 4, dest = 54 + y * stride + x * 3;
    out[dest] = data[source + 2]; out[dest + 1] = data[source + 1]; out[dest + 2] = data[source];
  }
  return out;
}

// Canvas encoders usually write a fixed 96 DPI. Set density metadata to
// match the selected raster resolution (WebP has no universal density field).
function pngDensity(bytes,dpi) {
  const ppm=Math.round(dpi/0.0254), phys=new Uint8Array(21), pv=new DataView(phys.buffer);
  pv.setUint32(0,9); phys.set([112,72,89,115],4); pv.setUint32(8,ppm);pv.setUint32(12,ppm);phys[16]=1;
  let crc=0xffffffff;
  for(const b of phys.subarray(4,17)){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  pv.setUint32(17,(crc^0xffffffff)>>>0);
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length), parts=[bytes.subarray(0,8)];
  let off=8, inserted=false;
  while(off+12<=bytes.length){
    const size=v.getUint32(off), end=off+size+12, type=String.fromCharCode(...bytes.subarray(off+4,off+8));
    if(end>bytes.length) throw new Error("Invalid encoded PNG.");
    if(type!=="pHYs")parts.push(bytes.subarray(off,end));
    if(type==="IHDR"){parts.push(phys);inserted=true;}
    off=end;
  }
  if(off!==bytes.length||!inserted)throw new Error("Invalid encoded PNG.");
  return new Blob(parts,{type:"image/png"});
}
function jpegDensity(bytes,dpi) {
  if(bytes[0]!==0xff||bytes[1]!==0xd8)throw new Error("Invalid encoded JPEG.");
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  for(let i=2;i+4<bytes.length;){
    if(bytes[i]!==0xff)break;
    const marker=bytes[i+1];
    if(marker===0xda||marker===0xd9)break;
    const size=v.getUint16(i+2);
    if(size<2||i+2+size>bytes.length)throw new Error("Invalid encoded JPEG marker.");
    if(marker===0xe0&&size>=16&&String.fromCharCode(...bytes.subarray(i+4,i+9))==="JFIF\0"){
      bytes[i+11]=1;v.setUint16(i+12,dpi);v.setUint16(i+14,dpi);
      return new Blob([bytes],{type:"image/jpeg"});
    }
    i+=2+size;
  }
  const app0=Uint8Array.from([0xff,0xe0,0,16,74,70,73,70,0,1,1,1,dpi>>>8,dpi&255,dpi>>>8,dpi&255,0,0]);
  return new Blob([bytes.subarray(0,2),app0,bytes.subarray(2)],{type:"image/jpeg"});
}

/** Standard PDF with one RGB JPEG XObject per page, preserving PDF MediaBox. */
export function buildReversePdf(pages) {
  const count = pages.length * 3 + 2;
  const offsets = [0];
  const parts = [];
  let offset = 0;
  function add(content) {
    const bytes = typeof content === "string" ? utf8.encode(content) : content;
    parts.push(bytes); offset += bytes.byteLength;
  }
  function object(n, ...content) { offsets[n] = offset; add(n + " 0 obj\n"); content.forEach(add); add("\nendobj\n"); }
  const stream = bytes => ["stream\n", bytes, "\nendstream"];
  add("%PDF-1.4\n"); add(Uint8Array.from([37, 226, 227, 207, 211, 10]));
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Count " + pages.length + " /Kids [" + pages.map((_, i) => (3 + i * 3) + " 0 R").join(" ") + "] >>");
  pages.forEach((p, i) => {
    const n = 3 + i * 3;
    object(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(p.widthPt)} ${num(p.heightPt)}] /Resources << /XObject << /Im0 ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`);
    object(n+1, `<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\n`, ...stream(p.bytes));
    const commands = utf8.encode(`q\n${num(p.widthPt)} 0 0 ${num(p.heightPt)} 0 0 cm\n/Im0 Do\nQ\n`);
    object(n+2, `<< /Length ${commands.length} >>\n`, ...stream(commands));
  });
  const xref = offset;
  add("xref\n0 " + (count + 1) + "\n0000000000 65535 f \n");
  for (let n = 1; n <= count; n++) add(String(offsets[n]).padStart(10, "0") + " 00000 n \n");
  add(`trailer\n<< /Size ${count+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const relsNS = "http://schemas.openxmlformats.org/package/2006/relationships";
const officeRelNS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const wordNS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const imageDrawing = (page, i) => {
  const cx = Math.round(page.widthPt * 12700), cy = Math.round(page.heightPt * 12700);
  return `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="0" locked="0" layoutInCell="0" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${i+1}" name="Page ${i+1}" descr="Rendered publication page, image-based"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${i+1}" name="page-${i+1}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${i+1}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`;
};
function section(page, editable) {
  const margin = editable ? 720 : 0;
  const w = Math.round(page.widthPt * 20), h = Math.round(page.heightPt * 20);
  if (w > 31680 || h > 31680 || w < 20 || h < 20) throw new Error("The original page size is outside Word's supported range (1 pt to 22 inches).");
  return `<w:sectPr><w:type w:val="nextPage"/><w:pgSz w:w="${w}" w:h="${h}"${w>h?' w:orient="landscape"':''}/><w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>`;
}
export function buildReverseDocx(pages, editable = false) {
  const files = [];
  const content = pages.map((p, i) => {
    const sect = section(p, editable), last = i === pages.length - 1;
    if (editable) {
      // Recovered text only: logical paragraphs, NOT reconstructed formatting.
      const paragraphs = String(p.text || "").split(/\r\n|\r|\n/).map(line => `<w:p><w:r><w:t xml:space="preserve">${xml(line)}</w:t></w:r></w:p>`).join("");
      return paragraphs + (last ? sect : `<w:p><w:pPr>${sect}</w:pPr></w:p>`);
    }
    files.push(entry(`word/media/page-${i+1}.jpg`, p.bytes));
    return `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>${last?"":sect}</w:pPr>${imageDrawing(p,i)}</w:p>${last?sect:""}`;
  }).join("");
  files.push(
    entry("[Content_Types].xml", declaration + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`),
    entry("_rels/.rels", declaration + `<Relationships xmlns="${relsNS}"><Relationship Id="rId1" Type="${officeRelNS}/officeDocument" Target="word/document.xml"/></Relationships>`),
    entry("word/document.xml", declaration + `<w:document xmlns:w="${wordNS}" xmlns:r="${officeRelNS}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${content}</w:body></w:document>`),
    entry("word/_rels/document.xml.rels", declaration + `<Relationships xmlns="${relsNS}">${editable?"":pages.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${officeRelNS}/image" Target="media/page-${i+1}.jpg"/>`).join("")}</Relationships>`)
  );
  return new Blob([buildZip(files)], { type: DOCX_MIME });
}

function buildReverseRtf(pages) {
  const parts = ["{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\f0"];
  for (let i=0; i<pages.length; i++) {
    const p=pages[i], w=Math.round(p.widthPt*20), h=Math.round(p.heightPt*20);
    parts.push(`\\sectd\\sbkpage\\pgwsxn${w}\\pghsxn${h}\\marglsxn0\\margrsxn0\\margtsxn0\\margbsxn0\\pard\\sl-20\\slmult0{\\pict\\jpegblip\\picw${p.width}\\pich${p.height}\\picwgoal${w}\\pichgoal${h}\n`);
    // Chunk the hex conversion to avoid quadratic concatenation.
    for(let start=0;start<p.bytes.length;start+=4096) parts.push(Array.from(p.bytes.subarray(start,start+4096), n=>n.toString(16).padStart(2,"0")).join(""));
    parts.push("}\\par", i===pages.length-1?"":"\\sect");
  }
  return new Blob([...parts,"}"],{type:"application/rtf"});
}

/**
 * Export a reverse parser document. Rasterizer receives SVG + dimensions,
 * MIME/quality/background/raw; returns Blob or RGBA ImageData when raw.
 * Multi-page image output is a ZIP, with individual blobs also returned.
 */
export async function exportReverse(doc, format, options = {}) {
  format = String(format).toLowerCase().replace(/^\./, "");
  if (format === "doc") throw new Error("Binary .doc export is not supported. Choose DOCX or Word-compatible RTF; neither is a binary DOC file.");
  if (!FORMATS.has(format)) throw new Error("Unsupported reverse export format: " + format);
  const pages = doc?.pages;
  if (!Array.isArray(pages) || !pages.length || pages.length>1000) throw new Error("Expected 1–1000 rendered publication pages.");
  const {dpi=150, quality=.92, filename="publication", onProgress, rasterize=browserRasterize} = options;
  if (!Number.isInteger(dpi) || dpi<36 || dpi>600) throw new Error("DPI must be an integer from 36 to 600.");
  if (!(quality>0 && quality<=1)) throw new Error("Quality must be above zero and at most one.");
  const base = safeBase(filename);
  for(const p of pages) {
    if (!Number.isFinite(p.widthPt)||!Number.isFinite(p.heightPt)||p.widthPt<=0||p.heightPt<=0||p.widthPt>14400||p.heightPt>14400) throw new Error("Invalid publication page dimensions.");
    assertSafeReverseSvg(p.svg);
  }
  if (format==="docx-text") {
    if (!pages.some(p=>typeof p.text==="string" && p.text.trim())) throw new Error("No native text was recovered. Choose image-based DOCX instead.");
    return {blob:buildReverseDocx(pages,true), filename:base+"-text.docx"};
  }
  const bundled = ["pdf","docx","rtf"].includes(format);
  const rendered = [], files = [];
  let totalPixels=0;
  for(let i=0;i<pages.length;i++) {
    const p=pages[i]; let blob;
    if(format==="svg") blob=new Blob([p.svg],{type:"image/svg+xml"});
    else {
      const {width,height}=pagePixels(p,dpi);
      totalPixels += width*height;
      if(totalPixels>250_000_000) throw new Error("The combined raster pages exceed the export size limit. Reduce DPI or export fewer pages.");
      const raw=["tif","tiff","bmp"].includes(format);
      const mime=bundled||["jpg","jpeg"].includes(format)?"image/jpeg":format==="webp"?"image/webp":"image/png";
      const result=await rasterize(p.svg,{width,height,mime,quality,background:raw||mime==="image/jpeg"?"#ffffff":null,raw});
      if(raw) {
        if(result?.width!==width||result?.height!==height||result?.data?.length!==width*height*4) throw new Error("Invalid rasterizer pixels.");
        blob=new Blob([format==="bmp"?encodeBmp(result,dpi):encodeTiff(result,dpi)],{type:format==="bmp"?"image/bmp":"image/tiff"});
      } else {
        if(!(result instanceof Blob)||result.type!==mime) throw new Error("Rasterizer returned an incorrect image format.");
        blob=!bundled&&mime==="image/png"?pngDensity(await asBytes(result),dpi):!bundled&&mime==="image/jpeg"?jpegDensity(await asBytes(result),dpi):result;
      }
      if(bundled) rendered.push({...p,width,height,bytes:await asBytes(blob)});
    }
    if(!bundled) files.push({filename:base+(pages.length>1?"-"+String(i+1).padStart(Math.max(3,String(pages.length).length),"0"):"")+"."+format,blob});
    onProgress?.({completed:i+1,total:pages.length});
  }
  if(bundled) return {filename:base+"."+format,blob:format==="pdf"?buildReversePdf(rendered):format==="docx"?buildReverseDocx(rendered):buildReverseRtf(rendered)};
  if(files.length===1) return {...files[0],files};
  const zip = buildZip(await Promise.all(files.map(async f=>entry(f.filename,await asBytes(f.blob)))));
  return {filename:base+"-"+format+"-pages.zip",blob:zip,files};
}
