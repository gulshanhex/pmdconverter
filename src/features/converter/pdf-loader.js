const DEFAULT_PDFJS_ROOT = "/assets/pdfjs/";
const modulePromises = new Map();

function resolvePdfJsRoot(pdfjsPath = DEFAULT_PDFJS_ROOT) {
  const normalized = pdfjsPath.endsWith("/") ? pdfjsPath : `${pdfjsPath}/`;
  return new URL(normalized, window.location.origin).href;
}

export function loadPdfJs({ pdfjsPath = DEFAULT_PDFJS_ROOT } = {}) {
  const rootUrl = resolvePdfJsRoot(pdfjsPath);
  if (!modulePromises.has(rootUrl)) {
    const promise = (async () => {
      const mainUrl = new URL("pdf.mjs", rootUrl).href;
      const workerUrl = new URL("pdf.worker.mjs", rootUrl).href;
      const pdfjs = await import(/* @vite-ignore */ mainUrl);
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      return pdfjs;
    })().catch(err => {
      modulePromises.delete(rootUrl);
      throw new Error(`Could not initialize local PDF engine (${err?.message || "network error"}). Retry selecting a PDF.`);
    });
    modulePromises.set(rootUrl, promise);
  }
  return modulePromises.get(rootUrl);
}

export function createDocumentTask(pdfjs, bytes, password, { pdfjsPath = DEFAULT_PDFJS_ROOT } = {}) {
  const rootUrl = resolvePdfJsRoot(pdfjsPath);
  return pdfjs.getDocument({
    data: bytes,
    password,
    cMapUrl: new URL("cmaps/", rootUrl).href,
    standardFontDataUrl: new URL("standard_fonts/", rootUrl).href,
    wasmUrl: new URL("wasm/", rootUrl).href,
    iccUrl: new URL("iccs/", rootUrl).href,
    cMapPacked: true,
    useWorkerFetch: true,
    isEvalSupported: false,
    stopAtErrors: false
  });
}
