import { openPdf, convertImageToPmd } from '../src/converter.js';

const fileInput = document.querySelector('#file');
const pageInput = document.querySelector('#page');
const pdfOptions = document.querySelector('#pdf-options');
const convertButton = document.querySelector('#convert');
const status = document.querySelector('#status');
const download = document.querySelector('#download');
let selected;
let pdfDocument;

fileInput.addEventListener('change', async () => {
  selected = fileInput.files?.[0];
  download.classList.add('hidden');
  convertButton.disabled = !selected;
  if (!selected) return;
  pdfOptions.classList.toggle('hidden', selected.type !== 'application/pdf');
  if (selected.type === 'application/pdf') {
    status.textContent = 'Reading PDF…';
    try { pdfDocument = await openPdf(selected, { pdfjsPath: '../public/assets/pdfjs/pdf.mjs', templatesPath: '../public/assets/templates/' }); status.textContent = `${pdfDocument.pageCount} page(s) ready.`; pageInput.max = String(pdfDocument.pageCount); }
    catch (error) { status.textContent = `Could not open PDF: ${error.message}`; convertButton.disabled = true; }
  } else status.textContent = `${selected.name} ready.`;
});

convertButton.addEventListener('click', async () => {
  if (!selected) return;
  convertButton.disabled = true; download.classList.add('hidden'); status.textContent = 'Converting…';
  try {
    let bytes;
    if (selected.type === 'application/pdf') {
      const page = Math.max(1, Number(pageInput.value) || 1);
      const result = await pdfDocument.convertPage(page, { templatesPath: '../public/assets/templates/' }, stage => { status.textContent = stage; });
      bytes = result.bytes;
    } else bytes = (await convertImageToPmd(selected, { templatesPath: '../public/assets/templates/' }, stage => { status.textContent = stage; })).bytes;
    const blob = new Blob([bytes], { type: 'application/octet-stream' });
    download.href = URL.createObjectURL(blob); download.download = `${selected.name.replace(/\.[^.]+$/, '')}.pmd`; download.textContent = `Download ${download.download}`; download.classList.remove('hidden'); status.textContent = 'Conversion complete.';
  } catch (error) { status.textContent = `Conversion failed: ${error.message}`; }
  finally { convertButton.disabled = false; }
});

document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => { await navigator.clipboard.writeText(button.dataset.copy); const old = button.textContent; button.textContent = 'Copied'; setTimeout(() => { button.textContent = old; }, 1200); }));
