import { openPdf, convertImageToPmd } from '../src/converter.js';

const fileInput = document.querySelector('#file');
const pageInput = document.querySelector('#page');
const pdfOptions = document.querySelector('#pdf-options');
const convertButton = document.querySelector('#convert');
const status = document.querySelector('#status');
const download = document.querySelector('#download');
const templatesPath = new URL('../public/assets/templates/', import.meta.url).href;
const pdfjsPath = new URL('../public/assets/pdfjs/', import.meta.url).href;
const isPdf = file => file?.type === 'application/pdf' || /\.pdf$/i.test(file?.name || '');
let selected;
let pdfDocument;
let selectionVersion = 0;
let downloadUrl;

function clearDownload() {
  download.classList.add('hidden');
  download.removeAttribute('href');
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = undefined;
}

async function closePdf(pdf) {
  try { await pdf?.close(); } catch { /* A replaced document no longer owns the UI. */ }
}

fileInput.addEventListener('change', async () => {
  const version = ++selectionVersion;
  const file = selected = fileInput.files?.[0];
  const previous = pdfDocument;
  pdfDocument = undefined;
  clearDownload();
  convertButton.disabled = true;
  pageInput.value = '1';
  pageInput.removeAttribute('max');
  pdfOptions.classList.toggle('hidden', !isPdf(file));
  status.textContent = file ? (isPdf(file) ? 'Reading PDF…' : `${file.name} ready.`) : 'Choose a file to begin.';
  await closePdf(previous);
  if (!file || version !== selectionVersion) return;
  if (isPdf(file)) {
    try {
      const pdf = await openPdf(file, { pdfjsPath, templatesPath });
      if (version !== selectionVersion) { await closePdf(pdf); return; }
      pdfDocument = pdf;
      status.textContent = `${pdf.pageCount} page(s) ready.`;
      pageInput.max = String(pdf.pageCount);
    } catch (error) {
      if (version === selectionVersion) status.textContent = `Could not open PDF: ${error.message}`;
      return;
    }
  }
  if (version === selectionVersion) convertButton.disabled = false;
});

convertButton.addEventListener('click', async () => {
  const file = selected;
  if (!file || (isPdf(file) && !pdfDocument)) return;
  convertButton.disabled = true;
  fileInput.disabled = true;
  pageInput.disabled = true;
  clearDownload();
  status.textContent = 'Converting…';
  try {
    let bytes;
    if (isPdf(file)) {
      const page = Math.max(1, Number(pageInput.value) || 1);
      const result = await pdfDocument.convertPage(page, { templatesPath }, stage => { status.textContent = stage; });
      bytes = result.bytes;
    } else bytes = (await convertImageToPmd(file, { templatesPath }, stage => { status.textContent = stage; })).bytes;
    downloadUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
    download.href = downloadUrl;
    download.download = `${file.name.replace(/\.[^.]+$/, '')}.pmd`;
    download.textContent = `Download ${download.download}`;
    download.classList.remove('hidden');
    status.textContent = 'Conversion complete.';
  } catch (error) { status.textContent = `Conversion failed: ${error.message}`; }
  finally {
    fileInput.disabled = false;
    pageInput.disabled = false;
    convertButton.disabled = false;
  }
});

window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  selectionVersion++;
  clearDownload();
  void closePdf(pdfDocument);
});

document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => { await navigator.clipboard.writeText(button.dataset.copy); const old = button.textContent; button.textContent = 'Copied'; setTimeout(() => { button.textContent = old; }, 1200); }));
