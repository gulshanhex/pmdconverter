# Architecture

PMD Converter is one repository with three user-facing entry points that share the same binary writer and format constraints.

## Web UI

The Astro site in `src/pages/`, `src/components/`, and `src/features/` provides the browser-local PDF and image workflows, template catalog, FAQ, tutorials, and contributor-facing documentation. It builds as a static site. PDF.js and template assets are served from `public/assets/` on the same origin.

## Reusable module

`src/converter.js` is the public browser entry point. It exposes `openPdf`, `convertImageToPmd`, and `buildZip`; `src/converter.d.ts` describes the public API. The module does not depend on the Astro layout, but it does require a browser canvas and same-origin static PDF.js/template assets.

## CLI

`cli/pmd-converter.mjs` is a Node entry point for raster image conversion. It uses Sharp for decoding and resizing, then reuses the PMD image writer, TIFF encoder, geometry solver, and bundled image template. PDF conversion remains in the browser entry points because the current PDF.js pipeline is browser-oriented.

## Binary core

`src/lib/pmd/` owns OLE2/CFB publication assembly and PageMaker geometry. `src/lib/image/` owns JPEG metadata and RGB TIFF encoding. These modules should remain independent from UI state and should be covered by deterministic tests in `test/`.

## Asset and license boundary

PDF.js, CMaps, fonts, ICC profiles, WASM decoders, and supplied PageMaker templates are shipped assets with their own notices. Preserve the files and notices when changing the asset pipeline. The `.gitattributes` file marks bundled runtime/generated assets so GitHub language statistics represent project source more accurately.
