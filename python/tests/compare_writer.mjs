// Optional reference comparison: the Python conversion itself never uses Node.
import { readFile } from 'node:fs/promises';
import { imagePublication } from '../../src/lib/pmd/image-publication.js';
import { openTemplate } from '../../src/lib/pmd/cfb.js';
import { strict as assert } from 'node:assert';

const [nativeFile, mode] = process.argv.slice(2);
const native = new Uint8Array(await readFile(nativeFile));
const { payload } = openTemplate(native);
const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
const table = view.getUint32(48, true);
const record = index => view.getUint32(table + index * 16 + 4, true);
const extract = index => {
  const descriptor = record(index);
  const count = view.getUint16(table + index * 16 + 2, true);
  const parts = [];
  for (let i = 0; i < count; i++) {
    const size = view.getUint16(descriptor + i * 10 + 2, true);
    const pos = view.getUint32(descriptor + i * 10 + 4, true);
    parts.push(payload.slice(pos, pos + size));
  }
  return Buffer.concat(parts);
};
const setup = record(0), shape = record(20);
const template = new Uint8Array(await readFile(new URL('../../public/assets/templates/image-layout.bin', import.meta.url)));
const expected = imagePublication(template, {
  width: view.getInt16(setup + 66, true),
  height: view.getInt16(setup + 68, true) - view.getInt16(setup + 64, true),
  pixelsWide: view.getUint16(shape + 36, true),
  pixelsHigh: view.getUint16(shape + 38, true),
  tiff: extract(21), jpeg: extract(22), placementMode: mode,
});
assert.deepEqual(Buffer.from(native), Buffer.from(expected));
