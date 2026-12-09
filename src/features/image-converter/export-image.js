import { MAX_TWIPS_W, MAX_TWIPS_H } from '../../lib/pmd/geometry.js';
import { PublicationTooLarge } from '../../lib/pmd/cfb.js';
import { imagePublication } from '../../lib/pmd/image-publication.js';
import { encodeTiff } from '../../lib/image/tiff.js';
import { jpegBytes } from '../../lib/image/jpeg.js';
import { blankSizes, templateBytes } from '../converter/template-assets.js';
import { decodeImageSource } from './decode-image.js';
import { resolveImageTargetGeometry } from './page-sizing.js';

/** Converts a browser image input into a native Adobe PageMaker 7 (.pmd) publication. */
export async function convertImagePage(input, opts = {}, onStage = () => {}, runtime = {}) {
  const getTemplate = runtime.templateBytes || templateBytes;
  const getSizes = runtime.blankSizes || blankSizes;
  const options = {
    pagePreset: 'auto',
    placementMode: 'margins',
    dpiPreset: 'auto',
    jpegQuality: 0.92,
    autoFitOversized: true,
    templatesPath: undefined,
    mimeType: input?.type || '',
    ...opts,
  };

  onStage('Decoding image…');
  const decoded = await (runtime.decodeImageSource || decodeImageSource)(input, options.mimeType);
  const canvas = (runtime.createCanvas ? runtime.createCanvas() : document.createElement('canvas'));
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });

  try {
    const sizesMap = options.pagePreset !== 'auto' && !options.presetTwips ? await getSizes(options.templatesPath) : null;
    const geom = resolveImageTargetGeometry(decoded.width, decoded.height, options, sizesMap);
    const { width, height, effectivePtW, effectivePtH, maxSafeDpi } = geom;

    if (width > MAX_TWIPS_W || height > MAX_TWIPS_H) {
      throw new Error('Image page exceeds PageMaker limit (22.75 × 45.51 in). Enable Auto-fit oversized pages.');
    }

    const startDpi = options.dpiPreset === 'auto'
      ? maxSafeDpi
      : Math.min(Number(options.dpiPreset), maxSafeDpi);

    const attempts = [
      { scaleFactor: 1.0, quality: options.jpegQuality },
      { scaleFactor: 0.9, quality: options.jpegQuality },
      { scaleFactor: 0.8, quality: Math.min(options.jpegQuality, 0.88) },
      { scaleFactor: 0.7, quality: Math.min(options.jpegQuality, 0.84) },
      { scaleFactor: 0.58, quality: Math.min(options.jpegQuality, 0.8) },
      { scaleFactor: 0.45, quality: Math.min(options.jpegQuality, 0.75) },
    ];

    for (const attempt of attempts) {
      const dpi = Math.max(24, Math.floor(startDpi * attempt.scaleFactor));
      const pixelsWide = Math.max(1, Math.round((effectivePtW * dpi) / 72));
      const pixelsHigh = Math.max(1, Math.round((effectivePtH * dpi) / 72));

      onStage(`Rendering at ${dpi} DPI (${pixelsWide}×${pixelsHigh} px)…`);
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pixelsWide, pixelsHigh);

      const scale = Math.min(pixelsWide / decoded.width, pixelsHigh / decoded.height);
      const drawW = Math.max(1, Math.round(decoded.width * scale));
      const drawH = Math.max(1, Math.round(decoded.height * scale));
      const drawX = Math.floor((pixelsWide - drawW) / 2);
      const drawY = Math.floor((pixelsHigh - drawH) / 2);
      decoded.draw(ctx, drawX, drawY, drawW, drawH);

      onStage(`Encoding JPEG + TIFF preview (${dpi} DPI)…`);
      const pixels = ctx.getImageData(0, 0, pixelsWide, pixelsHigh);
      const jpeg = await jpegBytes(canvas, dpi, attempt.quality);
      const tiff = encodeTiff(pixels, dpi);

      try {
        onStage('Packaging PMD binary stream…');
        const bytes = imagePublication(await getTemplate('image-layout.bin', options.templatesPath), {
          width,
          height,
          pixelsWide,
          pixelsHigh,
          tiff,
          jpeg,
          placementMode: options.placementMode,
        });
        return {
          bytes,
          width,
          height,
          dpi,
          pixelsWide,
          pixelsHigh,
          blank: false,
          scaled: geom.scaled,
          modeLabel: `${dpi} DPI · ${pixelsWide}×${pixelsHigh} px`,
        };
      } catch (error) {
        if (!(error instanceof PublicationTooLarge)) throw error;
      }
    }

    throw new Error('This image exceeds the converter stream capacity after all resolution retries.');
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    decoded.close();
  }
}
