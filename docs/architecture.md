# Architecture

[Official website](https://pmdconverter.app/) · [JavaScript integration](tutorials/javascript.md) · [CLI usage](tutorials/cli.md)

Two repositories have separate source ownership. `pmdconverter` owns the reusable engine, terminal UI, Node API, installers, native Python writer, and packaged local runtime. `pmdconverter-site` owns the Astro/PWA website and Design Studio source.

## Shared engine

`src/converter.js` is the browser entry point. `src/node.js` adds Node decoding and filesystem asset adapters. `convertSinglePage` and `convertImagePage` accept internal runtime adapters, so canvas selection, template loading and image decoding change without duplicating the render/retry/export pipeline. PMD/OLE2 assembly, geometry, JPEG/TIFF encoding and ZIP creation remain under `src/lib/` and the shared feature modules. Browser entry points do not import Node/native dependencies.

## Terminal and installation

`cli/lib/dashboard.mjs` owns the interactive prompts; `commands.mjs` owns command validation and batch output; `ui.mjs` owns colors and progress. Commands preserve the old image-conversion syntax. `scripts/setup.mjs` installs dependencies with visible output, emits slow-operation heartbeats, runs doctor, and reports the usable launcher. Remote shell/PowerShell installers also create a PATH command.

## Local web runtime

`cli/lib/server.mjs` serves fixed app/source/assets paths on `127.0.0.1` only. `public/app/` is a generated snapshot from the site’s static output, refreshed by `scripts/bundle-site.mjs`; it is intentionally shipped so end users do not need Astro. Shared PDF.js/templates are served from this module’s `public/assets/` rather than duplicated inside that snapshot. `public/tool/` is a small source-development fallback.

The local server inserts an `installed` runtime marker. On loopback only, the site uses that marker to skip hosted online verification and service worker registration. This is an availability distinction, not an authorization boundary. The public module itself has no online gate. The hosted PWA retains live same-origin verification before conversion/export.

## Editable designs

Studio source lives in the site repository. Its canvas renderer is shared by preview and export, keeps document coordinates in points, and passes exact physical dimensions to image-to-PMD with `placementMode: full`. Autosaved documents remain editable; exported PMDs each contain one rasterized image. IndexedDB revisions and image Blobs commit in a single transaction; optimistic revision checks and browser locks avoid silent cross-tab overwrites.

## Assets and native dependencies

Preserve PDF.js, CMap, font, ICC and WASM notices. Templates are checksum-verified before Node conversion. Sharp decodes input images; `@napi-rs/canvas` and `pdfjs-dist/legacy` render PDFs. CLI native support depends on the platform binaries published by those dependencies. The browser bundle needs no native decoder at runtime.
