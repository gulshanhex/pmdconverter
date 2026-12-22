# Changelog

## 1.5.3 — 2026-12-22

- Refine bundled navigation active state and tool icons; keep native APIs unchanged.


## 1.5.2 — 2026-12-22

- Bundle unified responsive recovery UI, shared menu icons, converter backgrounds, 3D WebP cards and updated browser documentation; native Node/Python APIs remain unchanged.


## 1.5.1 — 2026-12-22

- Bundle the verified v1.5.1 browser workspace: six independent legacy recovery tools and automatic same-origin file handoffs. Native Node and Python APIs remain unchanged.


## 1.5.0 — 2026-12-22

- Implement browser-local recovery of generated PageMaker PMD and native PageMaker publications through the bounded WebAssembly importer.
- Export actual PDF, visual DOCX/RTF, text-only DOCX where recoverable, PNG/JPEG/SVG/WebP/BMP/TIFF and image ZIPs.
- Add reverse converter pages and legacy PM6/P65 entry points to the installed browser app.
- Preserve original file bytes; report best-effort fidelity limitations, not native editability.


## 1.4.1 — 2026-12-22

- Refresh the bundled browser workspace and Design Studio from the companion site.
- Expand Node CLI and JavaScript tutorials, Python examples and Android / Termux guidance. Add current command evidence and canonical website links.
- Document editable Studio drafts separately from flattened PMD exports.
- Fix the local Studio launcher to open the actual bundled editor; preserve the old printed launcher path as a redirect. Serve WebP and AVIF artwork with their correct image content types.
- Preserve the native Python converter at 1.3.0; no PDF/image conversion-engine runtime change in this local workspace refresh.

## 1.4.0 — 2026-12-14

- Bundle 100 editable publication editions with original photography, paper textures, background artwork and typographic treatments.
- Add publication search across full edition copy, combined category and purpose filters, and print PDF downloads.
- Correct template action sizing, filter expansion and footer grouping.
- Serve JPEG artwork with the appropriate content type in the local web runtime.


## 1.3.1 — 2026-12-10

- Refresh bundled web/Studio screenshots, CLI captures and AI-readable tool/FAQ/API documentation.
- Keep native Python 1.3.0 and conversion behavior unchanged.
- Add Word DOC/DOCX to the terminal toolbox and a `word` launcher for the bundled local browser converter.


## 1.3.0 — 2026-12-10

- Replace the Python CLI bridge with independent Pillow/PDFium image and PDF conversion, packaged templates, PDF selection/ZIP and installed-wheel tests without Node.
- Bundle local DOC/DOCX → PDF preview → PMD conversion, Hindi fallback fonts and six file-handoff directions; no document uploads.
- Add custom page dimensions in mm, inches or points, orientation, page resizing with optional artwork scaling, undo and recovery.
- Ship 50 editable Studio starter designs, phone panels, lock/hide layers and independent page duplication.
- Add right-click/touch quick actions and cross-page layer copy/cut/paste; preserve imported photos/fonts across repeated WebKit saves and legacy draft loads.
- Simplify template cards to one size line and equal labelled actions; collapse secondary phone options and fit navigation at larger text sizes.
- Add active navigation pills, icon-only theme control and consistent top breadcrumbs; fix the phone drawer's viewport sizing.
- Replace the embedded favicon bitmap with a reproducible vector P/arrow mark and refresh discovery/keyword wording.
- Fix standalone web PDF assets, load races and stale results; fix Windows PDF resource separators and portable CLI test paths.
- Include optional Sharp WASM fallback for Android Termux and correct local font MIME types.
- Expand setup/usage/troubleshooting/developer Wikis and release installation guidance.


All notable project changes are documented here.

## Unreleased

- Added contributor governance documents, issue forms, pull request guidance, and security/support workflows.
- Added a fresh-clone verification command and documented the CLI, simple Web UI, and reusable Module entry points.
- Improved blog/tutorial page switching with a side library on desktop and an off-canvas drawer on phones, icon-only template downloads with full-card links, FAQ/Terms call-to-action links, and a pasteboard 404 page.
- Refreshed the bundled site snapshot and promoted pmdconverter.app and the GitHub repository inside the lightweight standalone web UI.

## 1.2.1 — 2026-12-09

- Edit text directly on the canvas and keep layer selection through undo and redo.
- Add 500% zoom, Fit page, transparent fills, opacity controls, dashed and dotted lines, line spacing and layer shortcuts.
- Import TTF and OTF fonts locally, include them in project backups and upgrade older drafts on open.

## 1.1.0 — 2026-12-09

- Added a no-argument interactive terminal UI while preserving direct CLI conversion.
- Added curl, Git, PowerShell, standalone HTML/CSS/JS, Python bridge, and Android Termux workflows.
- Added one-click copyable install commands to the standalone web tool and verification tests.

## 1.0.0 — 2026-12-07

- Initial public release of the browser-local PDF and image to Adobe PageMaker 7 PMD converter.
- Added 22 blank PMD templates, ZIP export, reusable browser module, tutorials, FAQ, and static Astro site.

## 1.2.0 — 2026-12-09

- Add a color terminal dashboard, PDF conversion, batch ZIP, templates, inspection, setup doctor and local web/Studio launchers.
- Share browser and native conversion logic; orient EXIF images before page sizing; validate flags and protect existing outputs.
- Show installation steps, dependency logs, heartbeats, failures and the actual launcher/PATH instructions.
- Bundle the local Design Studio/site so installed tools work offline; preserve the Python bridge and source web entry point.
- Add actual UI captures, installation/reference docs and integration tests.
