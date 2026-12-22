# Asset notices

This project's source code is released under the [MIT License](LICENSE). Third-party assets and dependencies retain their own licenses:

The site ships PDF.js 6.5.438 with its matching worker. Preserve its LICENSE and all resource-specific notices under `public/assets/pdfjs/`, including `cmaps/`, `standard_fonts/`, `iccs/`, and `wasm/`. Astro, Sharp, and other npm dependencies retain their respective licenses.

The 22 blank publication templates and the image-layout skeleton come from the supplied PageMaker project samples. The size catalog and integrity manifest identify the bytes used by the converter. Adobe PageMaker is an Adobe product. The application installer is a separate product.

The terminal dashboard uses `@clack/prompts`. Node PDF rendering uses `pdfjs-dist` (Apache-2.0) and `@napi-rs/canvas`; each dependency retains its package license. `public/app/` is generated from the companion MIT-licensed site repository. Documentation terminal captures render real PTY output using xterm.js; xterm.js is used for capture tooling only and is not a runtime dependency.

Native Python uses Pillow (MIT-CMU) and pypdfium2 (Apache-2.0/BSD-3-Clause wrapper; PDFium and its bundled dependencies retain their notices). See `python/THIRD_PARTY.md` and the installed wheels. Android image decoding can use `@img/sharp-wasm32` and its bundled libvips dependencies; retain that package's license notices.

## Browser-local PageMaker recovery

The independently compiled WebAssembly importer uses **libpagemaker 0.0.5** and **librevenge 0.0.7** under MPL-2.0, with Boost, Emscripten and zlib. The exact source download URLs, reproducible build command, checksums, licensing notices and fixture provenance are in [scripts/native-pmd/README.md](scripts/native-pmd/README.md) and [scripts/native-pmd/licenses/](scripts/native-pmd/licenses/). The upstream source remains available there; compiled artifacts under `src/reverse/native-assets/` retain applicable licenses. No Adobe proprietary executable or third-party website code is bundled.
