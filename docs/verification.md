# Release verification — 10 December 2026

## Engine and Python

- `npm ci` and all 17 Node tests pass on macOS. A real Windows 11 ARM64 VM running Node 24.22.3 passes the same 17 tests after fixing PDF.js resource-directory separators and a Windows test path. Actual Windows image/PDF CLI outputs are 146,432 and 1,739,264 bytes with valid CFB data. CMD setup and PowerShell-driven CLI checks pass.
- Native Python 1.3.0: ten source tests pass, including byte-for-byte parity with the JavaScript writer for four placement modes. A fresh installed wheel outside the checkout passes nine native tests with `PATH` empty; the optional Node comparison is skipped there. Pillow/PDFium perform conversion with no JS subprocess. Tests inspect raster pixels, blank/near-white PDFs, PDF selection/ZIP, EXIF/alpha, corrupt inputs, resource limits, no-clobber and atomic replacement.
- The actual old v1.2.1 GitHub tarball was separately downloaded and checksum-verified, globally installed under a clean isolated prefix, and tested. Both aliases, doctor, browser/Node imports, CLI PDF/image, installed browser downloads and an offline Studio draft pass. npm registry publication is not required for installation from a release tarball.
- Android API 37 ARM64 emulator, official Termux 0.118.3, upgraded packages and Node 24.23.0: clean `npm ci` with the optional Sharp WASM package, all doctor checks, blank template, image and PDF CLI conversion pass. Local web starts on port 8765. See [Termux notes](https://github.com/gulshanhex/pmdconverter/blob/main/docs/termux.md).
- Real standalone `/web/` served from the repository root passes PDF/PNG/EXIF-JPEG PMD downloads with `navigator.onLine=false`, corrupt input recovery, MIME fallback, page-range recovery and stale-PDF selection. No page errors, HTTP errors or document uploads occurred.

## Site, Studio and discovery

- Clean `npm ci`, all fifteen Node model/PWA/handoff tests and the Astro production build pass.
- All 50 published starter designs import into separate editable drafts. One design from every category exports valid PMD/ZIP. The renderer generated all thumbnails and found no clipped text frames. Two-sided layouts retain independent sides.
- Studio editing, local fonts, autosave/reload, undo/redo, lock/hide, page duplication, legacy schema migration, conflict copy, failed/interrupted save recovery, fresh-origin backup import and PMD/ZIP export pass. Hidden layers are omitted from output; locked layers remain printable.
- PDF, image and Word empty/loaded views plus Studio and template cards were checked at 320, 360, 390, 412, 768, 1024 and 1440 px in light/dark. No page/control overflow; template download buttons stay inside static/dynamic/filtered cards; phone pickers precede secondary controls. Cropped screenshots show actual synthetic test projects.
- DOCX Hindi/table/image fixture renders two pages; supported Word-authored DOC renders one page with an approximation warning; natural overflow renders five pages. Actual PMD embedded artwork was visually inspected for Hindi shaping, table grid and image. Corrupt/oversized/ZIP-limit tests, all six browse/drop/paste handoffs, mixed groups, blocked/expired storage, downloads and zero external document requests pass.
- PWA installability, icon PNG dimensions, hosted offline conversion gate, cache scope and offline template downloads pass. The cache fingerprint includes Word/fonts/design assets. Installed runtime bypasses hosted verification and the service worker.
- 44 canonical pages pass metadata, social-image, JSON-LD, internal-link and canonical validation. Sitemap index, robots, descriptive routes/legacy redirects and `llms.txt`/`llms.md` agree on the configured origin. Supplied Ahrefs snapshots inform wording without invented volumes or ranking claims.
- The favicon has no embedded bitmap; its committed vector reproducibly generates 16/32/48/180/192/512 px PNG/ICO/Apple/maskable assets. Small icons were visually checked against light and dark backgrounds; versioned links and revalidation headers refresh caches.

## Practical limits

Native Adobe PageMaker 7 opening is **confirmed by the project owner's manual testing**: generated PMD files and all shipped blank templates open natively in Adobe PageMaker 7. The PMD writer uses PageMaker-compatible technology, and the tested generated files remain readable by the native application. This manual result complements the automated byte, geometry and browser checks.

A physical Android device and Android-browser touch/export were not tested. Android native Python/PDFium is not claimed. Word rendering uses browser font/layout behavior and can differ from Microsoft Word; some legacy DOC files are rejected when the reader can recover only plain text. Save those as DOCX or PDF rather than losing tables/images silently. PMD exports flatten each page; editable elements stay in Studio drafts/backups. Browser storage belongs to one origin; backups transfer drafts across domains/devices.

Exact release assets, commits, CI and automatic Cloudflare deployment results are recorded in the GitHub releases. `/version.json` identifies the hosted version, source revision and exact engine pin.

## 10 December follow-up

Custom page setup adds mm/in/pt conversion, orientation, existing-page resizing with optional artwork scaling, undo/redo, autosave and backup support. Browser checks inspect exported PMD twips and setup-dialog bounds across the same seven widths and both themes. Windows Git checkouts preserve the hashed template JSON bytes through `.gitattributes` instead of applying CRLF conversion.

The full visual audit captures every canonical page plus 404 across Chromium phone/tablet/desktop sizes and WebKit phone/tablet sizes in both themes, using the opposite OS color preference. It checks actual page overflow, template/design action bounds, computed page colors, browser errors and screenshots. Raw captures and the review index are saved with the release work evidence.

Final UI evidence: 45 pages (44 canonical plus 404), 540 Chromium/WebKit captures; actual colors stay light/dark under the opposite OS preference, template/design buttons remain inside their cards, and no page errors occur. Custom size/resize/export and snapping also pass in both browser engines. The phone footer uses collapsible groups to avoid repeating long link columns.

The supplied template-card screenshot exposed clutter that the earlier bounds checks did not detect: repeated category badges, stacked twips and a wrapping action label. Cards now show a name, one mm size line and equal labelled Design/Download actions. A follow-up checks 64 combinations of Chromium/WebKit, eight widths (320–1536 px), both themes and normal/120% text. It checks line counts, action hit targets, filtered cards, picker order, collapsed options and real Studio navigation/CFB downloads. Representative phone and desktop screenshots were visually reviewed. The hidden workbench no longer leaves a blank gap below the picker.

Shared navigation is checked on all 45 pages in Chromium and WebKit at 320, 390, 768 and 1440 px: 360 page/width cases, each with normal and 120% text. Checks cover one breadcrumb before the heading, current-section pills, the phone drawer, theme accessibility/persistence and sticky positioning. The drawer's height must fill the viewport below the 64px header; removing the header backdrop filter fixes its previous zero-height containing block. Long inline code wraps without forcing horizontal page scrolling. Representative desktop, phone menu and dark-theme screenshots were inspected.

The live PWA check exposed Cloudflare's `/offline.html` → `/offline` redirect. Cached followed-redirect responses cannot be returned directly for manual-redirect navigation. The service worker reconstructs those navigation responses while preserving body, status and headers. Unit checks cover cached converter routes and the offline fallback; the local browser server reproduces the hosting redirect before the live PWA check is repeated.

Studio quick actions are tested in Chromium/WebKit: real canvas/layer/page right-clicks, copy/cut/paste with image references across pages, duplicate, lock/hide, stacking, text editing, page setup, photo chooser, keyboard access, phone bounds and actual three-page PMD ZIP export/reload. Image tests exposed WebKit's repeated Blob/File storage failure. New originals are prepared as ArrayBuffers before the write transaction and committed atomically with their metadata; unchanged immutable assets are not rewritten, and legacy Blob records remain readable. Full Studio recovery, failed-save, conflict, fonts and backup checks also pass after this storage change.
