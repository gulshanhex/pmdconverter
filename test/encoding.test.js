import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { encodeTiff } from 'pmd-converter/tiff';
import { buildZip } from 'pmd-converter/zip';
import { isWhiteImageData, findBlankTemplateName } from '../src/features/converter/blank.js';

const sizesUrl = new URL('../public/assets/templates/blank-sizes.json', import.meta.url);

test('encodeTiff writes little-endian uncompressed RGB TIFF strips with DPI tags', () => {
  const data = new Uint8ClampedArray([
    10, 20, 30, 255, 40, 50, 60, 255,
    70, 80, 90, 255, 100, 110, 120, 255,
  ]);
  const bytes = encodeTiff({ width: 2, height: 2, data }, 150);
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  assert.equal(dv.getUint16(0, true), 0x4949);
  assert.equal(dv.getUint16(2, true), 42);
  assert.deepEqual(Array.from(bytes.subarray(8, 20)), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120]);
});

test('blank helpers detect white buffers and match near-twip template sizes', async () => {
  assert.equal(isWhiteImageData({ data: new Uint8ClampedArray([255, 255, 255, 255, 255, 255, 255, 255]) }), true);
  assert.equal(isWhiteImageData({ data: new Uint8ClampedArray([255, 255, 254, 255]) }), false);

  const sizes = JSON.parse(await readFile(sizesUrl, 'utf8'));
  assert.equal(findBlankTemplateName(sizes, 11906, 16838), '01-blank-a4-portrait.pmd');
  assert.equal(findBlankTemplateName(sizes, 11905, 16839), '01-blank-a4-portrait.pmd');
  assert.equal(findBlankTemplateName(sizes, 5000, 5000), null);
});

test('buildZip packages multiple files with valid PKZIP local, central, and EOCD records', async () => {
  const blob = buildZip([
    { filename: 'page-1.pmd', bytes: new Uint8Array([1, 2, 3, 4]) },
    { filename: 'page-2.pmd', bytes: new Uint8Array([5, 6, 7]) },
  ]);
  const buf = new Uint8Array(await blob.arrayBuffer());
  const dv = new DataView(buf.buffer);
  assert.equal(dv.getUint32(0, true), 0x04034b50);
  assert.equal(dv.getUint32(buf.length - 22, true), 0x06054b50);
  assert.equal(dv.getUint16(buf.length - 14, true), 2);
});
