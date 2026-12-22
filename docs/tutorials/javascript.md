# Integrate the PMD converter with Node.js and browser applications

The reusable package belongs to [gulshanhex/pmdconverter](https://github.com/gulshanhex/pmdconverter). The public browser UI and help are at [pmdconverter.app](https://pmdconverter.app/). The engine exposes conversion functions, not Adobe PageMaker itself. It renders PDF pages or images and embeds the result as artwork in a PMD.

## 1. Install the package in your application

Install Node.js 24.22.3+ and npm. In your application directory, use the actual `.tgz` asset downloaded from [Releases](https://github.com/gulshanhex/pmdconverter/releases):

```sh
npm init -y
npm install /absolute/path/to/pmd-converter-1.4.1.tgz
```

This local install resolves standard module imports. A global install is useful for CLI commands but is not a substitute for a dependency declared in the application's project.

## 2. Convert an image in Node

Save the following as `convert.mjs` alongside the installed package, replace the file path with a real image, then run `node convert.mjs`:

```js
import { convertImageNode, inspectPmd } from 'pmd-converter/node';
import { writeFile } from 'node:fs/promises';

const result = await convertImageNode('photo.png', {
  pagePreset: 'a4-portrait',
  placementMode: 'margins',
  dpiPreset: 150,
  jpegQuality: 0.92,
});
await writeFile('photo.pmd', result.bytes, { flag: 'wx' });
console.log(await inspectPmd('photo.pmd'));
```

The API quality is a fraction from 0.01 to 1 (the CLI accepts an integer percentage). `result.bytes` contains the file; `wx` protects an existing output. Output page geometry and any adaptive DPI change come from the engine. `pagePreset` is an image sizing option; it can swap orientation to match the input image. Where an exact editor sheet orientation is required, use `presetTwips: [11906, 16838]` for the verified A4 portrait template dimensions.

## 3. Render selected PDF pages using Node

```js
import { openPdfNode } from 'pmd-converter/node';
import { writeFile } from 'node:fs/promises';

const pdf = await openPdfNode('book.pdf', { password: process.env.PMD_PASSWORD });
try {
  console.log('Pages:', pdf.pageCount);
  for (const n of [1, 3]) {
    if (n > pdf.pageCount) throw new Error(`Page ${n} does not exist`);
    const result = await pdf.convertPage(n, {
      dpiPreset: 'auto',
      placementMode: 'margins',
      includeAnnotations: true,
    });
    await writeFile(`page-${n}.pmd`, result.bytes, { flag: 'wx' });
  }
} finally {
  await pdf.close();
}
```

The document owns a PDF loading/rendering task, so close it even on failure. Each result is a standalone PMD. If you want ZIP, use the package ZIP export (`pmd-converter/zip`) or the prebuilt CLI batch path. PDF page dimensions normally follow the source PDF; oversized pages can auto-fit proportionally.

## 4. Browser module

Bundle the JavaScript module with your application (e.g. Astro/Vite), and serve the installed package's `public/assets/pdfjs/` and `public/assets/templates/` at your site's same-origin paths. Do not import the Node entrypoint into a browser bundle; it loads native decoders. `File` comes from your own input or drag/drop handler:

```js
import { openPdf, convertImageToPmd } from 'pmd-converter';

async function pdfPage(file, n) {
  const pdf = await openPdf(file, {
    pdfjsPath: '/assets/pdfjs/',
    templatesPath: '/assets/templates/',
  });
  try {
    const result = await pdf.convertPage(n);
    return new Blob([result.bytes], { type: 'application/octet-stream' });
  } finally {
    await pdf.close();
  }
}

async function picture(file) {
  const result = await convertImageToPmd(file, {
    pagePreset: 'a4-portrait',
    templatesPath: '/assets/templates/',
  });
  return new Blob([result.bytes], { type: 'application/octet-stream' });
}
```

Your application owns file selection, accessibility, progress, error messages and download UI. Copy only the required public assets; do not send private document contents to a server. Browser assets may need to be fetched on first load. The public engine API itself has no site verification gate; the hosted [official converter](https://pmdconverter.app/) applies its own online verification policy, and the installed local app uses a separate offline runtime.

## 5. Output contract and testing

- PDF, image, Word and Studio exports store flattened page artwork. Word rendering and Studio are part of the companion web application, not these engine imports. This API does **not** open or edit existing PMDs.
- Geometry, blank-template matching, CFB capacity and adaptive render resolution are verified by engine tests. Verify an output with `inspectPmd()`, and use Adobe PageMaker 7 on the target machine to check its actual appearance and opening.
- Catch errors/respect nonzero exit codes, protect output paths and inspect `ConvertResult` in [the type declarations](../../src/converter.d.ts). Do not assume every input can convert.
- Run `npm ci`, then `npm run check` and `npm run doctor` from the engine checkout. For Python, use the [independent Python tutorial](../../python/README.md).

[Engine architecture](../architecture.md) · [Official tools](https://pmdconverter.app/) · [Browser module tutorial](https://pmdconverter.app/tutorials/javascript-pmd-converter-module/)
