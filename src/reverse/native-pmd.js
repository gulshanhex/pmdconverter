/** Native Adobe PageMaker layout import using libpagemaker/librevenge (WASM).
 * File bytes never leave the browser; worker termination bounds parser runtime.
 */
import {tiffPreviewToPng} from './native-tiff.js';

const NS = 'http://www.w3.org/2000/svg';
const XLINK = 'http://www.w3.org/1999/xlink';
const tags = new Set('svg g defs rect circle ellipse line polyline polygon path text tspan image use clipPath mask pattern linearGradient radialGradient stop marker title desc'.split(' '));
const attrs = new Set('id x y x1 x2 y1 y2 cx cy r rx ry dx dy width height viewBox d points transform fill fill-rule fill-opacity stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stroke-miterlimit opacity color font-family font-size font-weight font-style font-variant text-decoration text-anchor dominant-baseline baseline-shift letter-spacing word-spacing preserveAspectRatio clip-path clip-rule mask visibility display gradientTransform gradientUnits spreadMethod offset stop-color stop-opacity fx fy marker-start marker-mid marker-end markerWidth markerHeight markerUnits refX refY orient patternUnits patternContentUnits patternTransform textLength lengthAdjust'.split(' '));
const styleAttrs = new Set('fill fill-rule fill-opacity stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stroke-miterlimit opacity color font-family font-size font-weight font-style font-variant text-decoration text-anchor dominant-baseline baseline-shift letter-spacing word-spacing clip-path clip-rule mask visibility display stop-color stop-opacity marker-start marker-mid marker-end'.split(' '));
const refs = new Set('fill stroke clip-path mask marker-start marker-mid marker-end'.split(' '));
const validRef = /^url\(\s*#[\w.:-]+\s*\)$/;
const validHref = /^(?:#[\w.:-]+|data:image\/(?:png|jpeg|jpg|gif|bmp|webp);base64,[a-z0-9+/=\s]+)$/i;
const safeAttr = (key,value) => {
  if (/[\\]|@import|\/\*|javascript:|https?:|data:|expression\(/i.test(value)) return false;
  return !/url\s*\(/i.test(value) || (refs.has(key) && validRef.test(value));
};

export function sanitizeNativeSvg(svg) {
  if (typeof svg !== 'string' || svg.length > 32*1024*1024 || /<!\s*(?:DOCTYPE|ENTITY)|<\?xml-stylesheet/i.test(svg)) throw Error('Invalid native SVG output.');
  const parsed = new DOMParser().parseFromString(svg,'image/svg+xml');
  if (parsed.querySelector('parsererror') || parsed.documentElement.localName !== 'svg' || parsed.documentElement.namespaceURI !== NS) throw Error('Invalid native SVG output.');
  const original = parsed.documentElement;
  const bounds = (original.getAttribute('viewBox')||'').trim().split(/\s+/).map(Number);
  if (bounds.length !== 4 || !bounds.every(Number.isFinite) || bounds[2] <= 0 || bounds[3] <= 0 || bounds[2] > 14400 || bounds[3] > 14400) throw Error('Invalid page geometry.');
  const clean = document.implementation.createDocument(NS,'svg');
  const root = clean.documentElement;
  let omitted = false, count=0, imagePixels=0;
  const copy = (from,to,depth) => {
    if (depth>100 || ++count>200000) throw Error('Publication is too complex to safely preview.');
    for (const attr of from.attributes) {
      const {localName:key,value,namespaceURI} = attr;
      if (key === 'href') {
        if ((namespaceURI === XLINK || !namespaceURI) && from.localName==='image' && /^data:image\/tiff;base64,/i.test(value)) {
          try {
            const converted=tiffPreviewToPng(value,32_000_000-imagePixels);
            imagePixels+=converted.pixels;
            to.setAttribute('href',converted.href);
          } catch { omitted=true; }
        } else if ((namespaceURI === XLINK || !namespaceURI) && validHref.test(value) && (from.localName==='use' ? value.startsWith('#') : from.localName==='image')) to.setAttribute('href',value);
        else omitted=true;
      } else if (key === 'style' && !namespaceURI) {
        for (const declaration of value.split(';')) {
          const colon=declaration.indexOf(':');
          if (colon<0) continue;
          const property=declaration.slice(0,colon).trim(), val=declaration.slice(colon+1).trim();
          if (styleAttrs.has(property) && safeAttr(property,val)) to.setAttribute(property,val);
          else omitted=true;
        }
      } else if (namespaceURI === 'http://www.w3.org/XML/1998/namespace' && key==='space' && ['default','preserve'].includes(value)) to.setAttributeNS(namespaceURI,'xml:space',value);
      else if (!namespaceURI && attrs.has(key) && safeAttr(key,value)) to.setAttribute(key,value);
      else if (!['xmlns','xlink','version'].includes(key)) omitted=true;
    }
    for (const child of from.childNodes) {
      if (child.nodeType === 3) to.appendChild(clean.createTextNode(child.nodeValue));
      else if (child.nodeType === 1) {
        if (!tags.has(child.localName) || child.namespaceURI !== NS) { omitted=true; continue; }
        const el=clean.createElementNS(NS,child.localName);
        copy(child,el,depth+1);
        if (el.localName==='image' && !el.getAttribute('href')) { omitted=true; continue; }
        to.appendChild(el);
      }
    }
  };
  copy(original,root,0);
  const widthPt=bounds[2],heightPt=bounds[3];
  root.setAttribute('width',widthPt+'pt');
  root.setAttribute('height',heightPt+'pt');
  // This is recovered text (reading order approximated), not a native editable import.
  const text=Array.from(root.querySelectorAll('text')).map(node=>node.textContent.trim()).filter(Boolean).join('\n');
  return {page:{svg:new XMLSerializer().serializeToString(root),widthPt,heightPt,text},omitted};
}

export async function parseNativePmd(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 32 || bytes.length>64*1024*1024) throw Error('Native PageMaker publication must be between 32 bytes and 64 MB.');
  if (typeof Worker==='undefined' || typeof DOMParser==='undefined') throw Error('Native PageMaker import requires a modern browser with WebAssembly workers.');
  const worker=new Worker(new URL('./native-pmd.worker.js',import.meta.url),{type:'module'});
  const warnings=['Native PageMaker import is best-effort. Fonts, linked graphics, special effects and layout may differ from the original. Check every page before export.'];
  const raw=await new Promise((resolve,reject)=>{
    const fail=message=>{clearTimeout(timer);worker.terminate();reject(Error(message));};
    const timer=setTimeout(()=>fail('Native PageMaker parsing exceeded the processing time limit.'),30000);
    worker.onerror=()=>fail('Native PageMaker parser could not start or ran out of memory.');
    worker.onmessage=({data})=>{
      if(data?.error) {fail(data.error);return;}
      clearTimeout(timer);worker.terminate();resolve(data.pages);
    };
    const copy=bytes.slice().buffer;
    worker.postMessage(copy,[copy]);
  });
  if (!Array.isArray(raw) || !raw.length || raw.length>250) throw Error('No usable PageMaker pages were recovered.');
  const result=raw.map(sanitizeNativeSvg);
  if(result.some(x=>x.omitted)) warnings.push('Some unsupported or unsafe SVG elements, styling, or graphics were omitted.');
  return {pages:result.map(x=>x.page),warnings};
}
