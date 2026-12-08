import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { blankPublication, openTemplate, PublicationTooLarge } from 'pmd-converter/writer';
import { imagePublication } from 'pmd-converter/image-writer';
import { encodeTiff } from 'pmd-converter/tiff';
import { openPdf } from 'pmd-converter';

const root = new URL('../public/assets/templates/', import.meta.url);
const read = name => readFile(new URL(name, root));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('public API imports without initializing the PDF engine', () => {
  assert.equal(typeof openPdf, 'function');
  assert.equal(typeof imagePublication, 'function');
});

test('all 24 assets match their integrity manifest', async () => {
  const manifest = JSON.parse(await read('integrity.json'));
  assert.equal(Object.keys(manifest).length, 24);
  for (const [name, expected] of Object.entries(manifest)) {
    const bytes = await read(name);
    assert.equal(bytes.length, expected.bytes, name);
    assert.equal(hash(bytes), expected.sha256, name);
  }
});

test('repeated publications preserve A4 template bytes and reproduce the reference output', async () => {
  const source = new Uint8Array(await read('01-blank-a4-portrait.pmd'));
  const original = hash(source);
  for (let i = 0; i < 2; i++) {
    const output = blankPublication(source);
    assert.ok(openTemplate(output).payload.length > 0);
    assert.equal(hash(output), '273cedb0beb248b53d066db7f8da3fbfc595db17f607bba97959d5f9eaadfe35');
    assert.equal(hash(source), original);
  }
});

test('blankPublication succeeds across all 22 PageMaker 7 template files', async () => {
  const sizes = JSON.parse(await read('blank-sizes.json'));
  const files = Object.values(sizes);
  assert.equal(files.length, 22);
  for (const file of files) {
    const raw = new Uint8Array(await read(file));
    const committed = blankPublication(raw);
    assert.equal(committed.length, 28160, file);
    assert.ok(openTemplate(committed).payload.length > 0, file);
  }
});

test('imagePublication writes valid OLE2/CFB output and enforces the 109 FAT sector ceiling', async () => {
  const layout = new Uint8Array(await read('image-layout.bin'));
  const pixelsWide = 4;
  const pixelsHigh = 4;
  const rgba = new Uint8ClampedArray(pixelsWide * pixelsHigh * 4).fill(255);
  const tiff = encodeTiff({ width: pixelsWide, height: pixelsHigh, data: rgba }, 150);
  const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);

  const out = imagePublication(layout, {
    width: 11906,
    height: 16838,
    pixelsWide,
    pixelsHigh,
    tiff,
    jpeg: fakeJpeg,
    placementMode: 'margins',
  });
  const parsed = openTemplate(out);
  assert.ok(parsed.payload.length > 0);
  assert.equal(out[0], 0xd0);
  assert.equal(out[1], 0xcf);

  const oversizedTiff = new Uint8Array(7_200_000);
  assert.throws(
    () => imagePublication(layout, {
      width: 11906,
      height: 16838,
      pixelsWide,
      pixelsHigh,
      tiff: oversizedTiff,
      jpeg: fakeJpeg,
      placementMode: 'margins',
    }),
    PublicationTooLarge
  );
});
