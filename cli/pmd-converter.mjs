#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import sharp from 'sharp';
import { imagePublication } from '../src/lib/pmd/image-publication.js';
import { PublicationTooLarge } from '../src/lib/pmd/cfb.js';
import { encodeTiff } from '../src/lib/image/tiff.js';
import { resolveImageTargetGeometry } from '../src/features/image-converter/page-sizing.js';

function usage() {
  console.log(`PMD Converter CLI\n\nUsage:\n  npm run cli -- input.png --output output.pmd [--dpi 150] [--quality 92]\n\nThe CLI currently converts raster images. PDF conversion remains available in the browser web app and reusable browser module.`);
}

function args(argv) {
  const positional = argv.filter(item => !item.startsWith('--'));
  const input = positional[0];
  const outputIndex = argv.indexOf('--output');
  const output = outputIndex >= 0 ? argv[outputIndex + 1] : undefined;
  const dpiIndex = argv.indexOf('--dpi');
  const qualityIndex = argv.indexOf('--quality');
  return {
    input,
    output,
    dpi: dpiIndex >= 0 ? Number(argv[dpiIndex + 1]) : undefined,
    quality: qualityIndex >= 0 ? Number(argv[qualityIndex + 1]) / 100 : 0.92,
  };
}

function patchJfifDensity(bytes, dpi) {
  const out = new Uint8Array(bytes);
  for (let offset = 2; offset + 18 < out.length;) {
    if (out[offset] !== 0xff) { offset += 1; continue; }
    const marker = out[offset + 1];
    if (marker === 0xda) break;
    if (marker === 0xe0 && out[offset + 4] === 0x4a && out[offset + 5] === 0x46 && out[offset + 6] === 0x49 && out[offset + 7] === 0x46) {
      out[offset + 11] = 1;
      const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
      view.setUint16(offset + 12, dpi);
      view.setUint16(offset + 14, dpi);
      return out;
    }
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) { offset += 2; continue; }
    if (offset + 4 > out.length) break;
    const length = (out[offset + 2] << 8) | out[offset + 3];
    if (length < 2) break;
    offset += length + 2;
  }
  return out;
}

async function convertImage(inputPath, outputPath, options) {
  const absoluteInput = path.resolve(inputPath);
  const source = sharp(absoluteInput).rotate().flatten({ background: '#ffffff' });
  const metadata = await source.metadata();
  if (!metadata.width || !metadata.height) throw new Error('Could not read image dimensions.');
  const geometry = resolveImageTargetGeometry(metadata.width, metadata.height, { pagePreset: 'auto', dpiPreset: options.dpi ?? 'auto' });
  const startDpi = options.dpi ? Math.min(options.dpi, geometry.maxSafeDpi) : geometry.maxSafeDpi;
  const template = await readFile(new URL('../public/assets/templates/image-layout.bin', import.meta.url));
  const attempts = [1, 0.9, 0.8, 0.7, 0.58, 0.45];

  for (const factor of attempts) {
    const dpi = Math.max(24, Math.floor(startDpi * factor));
    const pixelsWide = Math.max(1, Math.round((geometry.effectivePtW * dpi) / 72));
    const pixelsHigh = Math.max(1, Math.round((geometry.effectivePtH * dpi) / 72));
    const rendered = await source.clone().resize(pixelsWide, pixelsHigh, { fit: 'contain', background: '#ffffff' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const jpegBuffer = await source.clone().resize(pixelsWide, pixelsHigh, { fit: 'contain', background: '#ffffff' }).jpeg({ quality: Math.round(options.quality * 100), chromaSubsampling: '4:4:4' }).toBuffer();
    const jpeg = patchJfifDensity(jpegBuffer, dpi);
    const tiff = encodeTiff({ width: pixelsWide, height: pixelsHigh, data: new Uint8ClampedArray(rendered.data) }, dpi);
    try {
      const bytes = imagePublication(template, { width: geometry.width, height: geometry.height, pixelsWide, pixelsHigh, tiff, jpeg, placementMode: 'margins' });
      await writeFile(outputPath, bytes);
      console.log(`Wrote ${outputPath} (${bytes.length} bytes, ${dpi} DPI, ${pixelsWide}×${pixelsHigh}px)`);
      return;
    } catch (error) {
      if (!(error instanceof PublicationTooLarge)) throw error;
    }
  }
  throw new Error('Image exceeded the PageMaker publication size limit after all retries.');
}

const options = args(process.argv.slice(2));
if (!options.input || !options.output || process.argv.includes('--help')) {
  usage();
  process.exit(options.input || process.argv.includes('--help') ? 0 : 1);
}
if (!Number.isFinite(options.quality) || options.quality <= 0 || options.quality > 1) throw new Error('--quality must be between 1 and 100.');
await convertImage(options.input, options.output, options);
