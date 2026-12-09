import { computePageGeometry, MAX_TWIPS_W, MAX_TWIPS_H } from '../../lib/pmd/geometry.js';
import { blankPublication, PublicationTooLarge } from '../../lib/pmd/cfb.js';
import { imagePublication } from '../../lib/pmd/image-publication.js';
import { encodeTiff } from '../../lib/image/tiff.js';
import { jpegBytes } from '../../lib/image/jpeg.js';
import { blankSizes, templateBytes } from './template-assets.js';
import { findBlankTemplateName, isWhiteImageData } from './blank.js';

export async function convertSinglePage(pdfjs, pageInfo, opts, onStage, runtime = {}) {
  const getTemplate = runtime.templateBytes || templateBytes;
  const getSizes = runtime.blankSizes || blankSizes;
  const geom = computePageGeometry(pageInfo.pointSize, opts.autoFitOversized);
  const { width, height, fitScale, maxSafeDpi } = geom;

  if (width > MAX_TWIPS_W || height > MAX_TWIPS_H) {
    throw new Error("Page exceeds the converter coordinate range (max 22.75 × 45.51 in). Enable Auto-fit oversized pages.");
  }

  const startDpi = opts.dpiPreset === "auto"
    ? maxSafeDpi
    : Math.min(Number(opts.dpiPreset), maxSafeDpi);

  const canvas = (runtime.createCanvas ? runtime.createCanvas() : document.createElement("canvas"));
  const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
  const annotationMode = opts.includeAnnotations
    ? pdfjs.AnnotationMode.ENABLE_STORAGE
    : pdfjs.AnnotationMode.DISABLE;


  try {
    const attempts = [
    { scaleFactor: 1.0, quality: opts.jpegQuality },
    { scaleFactor: 0.9, quality: opts.jpegQuality },
    { scaleFactor: 0.8, quality: Math.min(opts.jpegQuality, 0.88) },
    { scaleFactor: 0.7, quality: Math.min(opts.jpegQuality, 0.84) },
    { scaleFactor: 0.58, quality: Math.min(opts.jpegQuality, 0.8) },
    { scaleFactor: 0.45, quality: Math.min(opts.jpegQuality, 0.75) }
  ];

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    const dpi = Math.max(24, Math.floor(startDpi * attempt.scaleFactor));
    const viewport = pageInfo.page.getViewport({ scale: (dpi / 72) * fitScale });
    const pixelsWide = Math.max(1, Math.ceil(viewport.width - 1e-7));
    const pixelsHigh = Math.max(1, Math.ceil(viewport.height - 1e-7));

    onStage(`Rendering at ${dpi} DPI (${pixelsWide}×${pixelsHigh} px)…`);
    canvas.width = pixelsWide;
    canvas.height = pixelsHigh;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pixelsWide, pixelsHigh);

    await pageInfo.page.render({
      canvasContext: ctx,
      viewport,
      background: "#fff",
      annotationMode
    }).promise;

    const pixels = ctx.getImageData(0, 0, pixelsWide, pixelsHigh);

    if (i === 0 && opts.useBlankTemplates && isWhiteImageData(pixels)) {
      const blankName = findBlankTemplateName(await getSizes(opts.templatesPath), width, height);
      if (blankName) {
        onStage("Writing native PageMaker blank template…");
        const template = await getTemplate(blankName, opts.templatesPath);
        return {
          bytes: blankPublication(template),
          width,
          height,
          dpi: 0,
          pixelsWide,
          pixelsHigh,
          blank: true,
          scaled: geom.scaled,
          modeLabel: `Blank template (${blankName.replace(/^\d+-blank-|\.pmd$/g, "")})`
        };
      }
      const fallbackDpi = 24;
      const fbVp = pageInfo.page.getViewport({ scale: (fallbackDpi / 72) * fitScale });
      const fbW = Math.max(1, Math.ceil(fbVp.width - 1e-7));
      const fbH = Math.max(1, Math.ceil(fbVp.height - 1e-7));
      canvas.width = fbW;
      canvas.height = fbH;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, fbW, fbH);
      const fbPixels = ctx.getImageData(0, 0, fbW, fbH);
      const fbJpeg = await jpegBytes(canvas, fallbackDpi, 0.85);
      const fbTiff = encodeTiff(fbPixels, fallbackDpi);
      const bytes = imagePublication(await getTemplate("image-layout.bin", opts.templatesPath), {
        width,
        height,
        pixelsWide: fbW,
        pixelsHigh: fbH,
        tiff: fbTiff,
        jpeg: fbJpeg,
        placementMode: opts.placementMode
      });
      return {
        bytes,
        width,
        height,
        dpi: fallbackDpi,
        pixelsWide: fbW,
        pixelsHigh: fbH,
        blank: true,
        scaled: geom.scaled,
        modeLabel: "Blank page (custom size)"
      };
    }

    onStage(`Encoding JPEG + TIFF preview (${dpi} DPI)…`);
    const jpeg = await jpegBytes(canvas, dpi, attempt.quality);
    const tiff = encodeTiff(pixels, dpi);

    try {
      onStage("Packaging PMD binary stream…");
      const bytes = imagePublication(await getTemplate("image-layout.bin", opts.templatesPath), {
        width,
        height,
        pixelsWide,
        pixelsHigh,
        tiff,
        jpeg,
        placementMode: opts.placementMode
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
        modeLabel: `${dpi} DPI · ${pixelsWide}×${pixelsHigh} px`
      };
    } catch (error) {
      if (!(error instanceof PublicationTooLarge)) throw error;
    }
  }

  throw new Error("This page exceeds the converter’s stream capacity after all resolution retries.");
  } finally {
    canvas.width = canvas.height = 0;
  }
}
