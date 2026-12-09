#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import sharp from 'sharp';
import { imagePublication } from '../src/lib/pmd/image-publication.js';
import { PublicationTooLarge } from '../src/lib/pmd/cfb.js';
import { encodeTiff } from '../src/lib/image/tiff.js';
import { resolveImageTargetGeometry } from '../src/features/image-converter/page-sizing.js';
import packageJson from '../package.json' with { type: 'json' };

function usage() {
  console.log(`PMD Converter ${packageJson.version}

Interactive mode:
  pmd-converter

Direct image conversion:
  pmd-converter input.png --output output.pmd [--dpi 150] [--quality 92]

Other commands:
  pmd-converter --help
  pmd-converter --version

PDF conversion is available through the standalone web tool and browser API.`);
}

function args(argv) {
  const positional = argv.filter(item => !item.startsWith('--'));
  const input = positional[0];
  const outputIndex = argv.indexOf('--output');
  const output = outputIndex >= 0 ? argv[outputIndex + 1] : undefined;
  const dpiIndex = argv.indexOf('--dpi');
  const qualityIndex = argv.indexOf('--quality');
  return { input, output, dpi: dpiIndex >= 0 ? Number(argv[dpiIndex + 1]) : undefined, quality: qualityIndex >= 0 ? Number(argv[qualityIndex + 1]) / 100 : 0.92 };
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
      view.setUint16(offset + 12, dpi); view.setUint16(offset + 14, dpi);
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

export async function convertImage(inputPath, outputPath, options = {}) {
  const source = sharp(path.resolve(inputPath)).rotate().flatten({ background: '#ffffff' });
  const metadata = await source.metadata();
  if (!metadata.width || !metadata.height) throw new Error('Could not read image dimensions.');
  const geometry = resolveImageTargetGeometry(metadata.width, metadata.height, { pagePreset: 'auto', dpiPreset: options.dpi ?? 'auto' });
  const startDpi = options.dpi ? Math.min(options.dpi, geometry.maxSafeDpi) : geometry.maxSafeDpi;
  const template = await readFile(new URL('../public/assets/templates/image-layout.bin', import.meta.url));
  const attempts = [1, 0.9, 0.8, 0.7, 0.58, 0.45];
  const quality = options.quality ?? 0.92;
  for (const factor of attempts) {
    const dpi = Math.max(24, Math.floor(startDpi * factor));
    const pixelsWide = Math.max(1, Math.round((geometry.effectivePtW * dpi) / 72));
    const pixelsHigh = Math.max(1, Math.round((geometry.effectivePtH * dpi) / 72));
    const rendered = await source.clone().resize(pixelsWide, pixelsHigh, { fit: 'contain', background: '#ffffff' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const jpegBuffer = await source.clone().resize(pixelsWide, pixelsHigh, { fit: 'contain', background: '#ffffff' }).jpeg({ quality: Math.round(quality * 100), chromaSubsampling: '4:4:4' }).toBuffer();
    const jpeg = patchJfifDensity(jpegBuffer, dpi);
    const tiff = encodeTiff({ width: pixelsWide, height: pixelsHigh, data: new Uint8ClampedArray(rendered.data) }, dpi);
    try {
      const bytes = imagePublication(template, { width: geometry.width, height: geometry.height, pixelsWide, pixelsHigh, tiff, jpeg, placementMode: 'margins' });
      await writeFile(outputPath, bytes);
      return { bytes: bytes.length, dpi, pixelsWide, pixelsHigh };
    } catch (error) {
      if (!(error instanceof PublicationTooLarge)) throw error;
    }
  }
  throw new Error('Image exceeded the PageMaker publication size limit after all retries.');
}

async function runInteractive() {
  const rl = createInterface({ input, output });
  console.log(`\nPMD Converter ${packageJson.version}\nConvert an image to an Adobe PageMaker 7 .pmd file.\n`);
  try {
    while (true) {
      console.log('1) Convert an image\n2) Show commands\n3) Exit');
      const choice = (await rl.question('Choose 1-3: ')).trim();
      if (choice === '3' || choice.toLowerCase() === 'q') break;
      if (choice === '2') { usage(); continue; }
      if (choice !== '1') { console.log('Please choose 1, 2, or 3.\n'); continue; }
      const inputPath = (await rl.question('Input image path: ')).trim();
      if (!inputPath) { console.log('Input path is required.\n'); continue; }
      const defaultOutput = `${path.basename(inputPath, path.extname(inputPath))}.pmd`;
      const outputPath = (await rl.question(`Output path [${defaultOutput}]: `)).trim() || defaultOutput;
      const dpiText = (await rl.question('DPI [auto]: ')).trim();
      const qualityText = (await rl.question('JPEG quality 1-100 [92]: ')).trim();
      const dpi = dpiText ? Number(dpiText) : undefined;
      const quality = qualityText ? Number(qualityText) / 100 : 0.92;
      if (dpi !== undefined && (!Number.isFinite(dpi) || dpi < 24)) throw new Error('DPI must be at least 24.');
      if (!Number.isFinite(quality) || quality <= 0 || quality > 1) throw new Error('Quality must be between 1 and 100.');
      console.log('Converting…');
      const result = await convertImage(inputPath, outputPath, { dpi, quality });
      console.log(`Done: ${outputPath} (${result.bytes} bytes, ${result.dpi} DPI).\n`);
    }
  } finally { rl.close(); }
}

const argv = process.argv.slice(2);
if (argv.includes('--help')) {
  usage();
} else if (argv.includes('--version')) {
  console.log(packageJson.version);
} else if (argv.length === 0) {
  await runInteractive();
} else {
  const options = args(argv);
  if (!options.input || !options.output) { usage(); process.exit(1); }
  if (!Number.isFinite(options.quality) || options.quality <= 0 || options.quality > 1) throw new Error('--quality must be between 1 and 100.');
  const result = await convertImage(options.input, options.output, options);
  console.log(`Wrote ${options.output} (${result.bytes} bytes, ${result.dpi} DPI, ${result.pixelsWide}×${result.pixelsHigh}px)`);
}
