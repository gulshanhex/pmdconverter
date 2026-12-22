import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import createParser from '../../src/reverse/native-assets/pagemaker.mjs';

test('independently compiled native WASM recovers LibreOffice PM7 regression fixture', async () => {
  const mod=await createParser({wasmBinary:await readFile(new URL('../../src/reverse/native-assets/pagemaker.wasm',import.meta.url))});
  const bytes=await readFile(new URL('./shapes.pmd',import.meta.url));
  const ptr=mod._malloc(bytes.length);
  try {
    mod.HEAPU8.set(bytes,ptr);
    assert.equal(mod._parse_native(ptr,bytes.length),1);
    const svg=mod.UTF8ToString(mod._page_data(0));
    assert.match(svg,/<svg[\s>]/);
    assert.match(svg,/viewBox="0 0 612(?:\.0+)? 792(?:\.0+)?"/);
    assert.match(svg,/Hello/);
    assert.ok((svg.match(/<(?:rect|ellipse|path|polygon|polyline|text)\b/g)||[]).length>=4);
    assert.equal(mod._parse_native(ptr,1024),0);
  } finally { mod._free(ptr); }
});
