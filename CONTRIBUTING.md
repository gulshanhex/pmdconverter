# Contributing

Thanks for helping improve PMD Converter. The project has three supported entry points: the browser-local Web UI, the image-focused CLI, and the reusable browser module. Please keep changes focused on one surface or one user-visible problem at a time.

## Start from a clean checkout

Use the Node version in `.nvmrc`. Every command below is intended to run from the repository root after cloning this repository:

```sh
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
npm ci
npm run check
npm run cli -- --help
```

`npm run check` runs the complete Node test suite and the Astro production build. Use `npm run dev` for browser work and `npm run preview` to inspect the generated static output. The CLI currently converts raster images; the browser UI and module provide PDF conversion through PDF.js.

## Repository map

The Astro routes and components live under `src/pages/`, `src/components/`, and `src/layouts/`. Browser conversion features live under `src/features/`; the reusable public entry point is `src/converter.js` with declarations in `src/converter.d.ts`. PMD/OLE2, geometry, JPEG, and TIFF writers live under `src/lib/`. The CLI is in `cli/`, browser assets are under `public/assets/`, tests are under `test/`, and editorial content is under `src/content/`.

Keep the writer independent of UI state and keep one feature per module or stylesheet. Preserve third-party notices under `public/assets/pdfjs/` and update `THIRD_PARTY.md` when adding assets or dependencies.

## Pull requests

Before opening a PR, run `npm ci`, `npm run check`, and any relevant CLI or browser reproduction. Explain the user-visible change, the exact reproduction steps, and any compatibility impact. For writer changes, compare twips dimensions, image placement, embedded payloads, output size, and deterministic hashes where appropriate. Label browser, binary, and native PageMaker checks separately.

Do not commit personal documents, VM files, local QA logs, credentials, generated `dist/` output, or `node_modules/`. Use synthetic PDFs and images that can be shared. Contributions are made under the MIT License. Please read the [Code of Conduct](CODE_OF_CONDUCT.md), [Security Policy](SECURITY.md), and [Support Guide](SUPPORT.md) before contributing.
