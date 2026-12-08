import { createDocumentTask, loadPdfJs } from './features/converter/pdf-loader.js';
import { convertSinglePage } from './features/converter/export-page.js';
export { buildZip } from './features/converter/zip.js';
export { convertImagePage as convertImageToPmd } from './features/image-converter/export-image.js';

async function toBytes(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (input && typeof input.arrayBuffer === 'function') {
    return new Uint8Array(await input.arrayBuffer());
  }
  throw new TypeError('Expected a File, Blob, ArrayBuffer, or Uint8Array PDF input.');
}

/** Open a browser File, Blob, ArrayBuffer, or Uint8Array. Pass optional password and asset root overrides. */
export async function openPdf(input, { password, pdfjsPath, templatesPath } = {}) {
  const bytes = await toBytes(input);
  const pdfjs = await loadPdfJs({ pdfjsPath });
  const task = createDocumentTask(pdfjs, bytes, password, { pdfjsPath });
  try {
    const pdf = await task.promise;
    return {
      pageCount: pdf.numPages,
      async convertPage(number, settings = {}, onStage = () => {}) {
        if (!Number.isInteger(number) || number < 1 || number > pdf.numPages) {
          throw new RangeError(`Page number ${number} is out of range (1..${pdf.numPages}).`);
        }
        const page = await pdf.getPage(number);
        const options = {
          placementMode: 'margins',
          dpiPreset: 'auto',
          jpegQuality: 0.92,
          useBlankTemplates: true,
          autoFitOversized: true,
          includeAnnotations: true,
          templatesPath,
          ...settings,
        };
        return convertSinglePage(pdfjs, { page, pointSize: page.getViewport({ scale: 1 }) }, options, onStage);
      },
      close: () => task.destroy(),
    };
  } catch (error) {
    await task.destroy();
    throw error;
  }
}
