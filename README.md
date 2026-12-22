# PMD Converter

A local PageMaker 7 toolbox: a color terminal dashboard, PDF/image conversion, batch ZIP, 22 blank templates, PMD inspection, and a browser workspace with local Word conversion, Design Studio and browser-local reverse PageMaker recovery. Project source code is MIT licensed; the bundled native-format importer and its dependencies retain their own licenses.

**Official website: [pmdconverter.app](https://pmdconverter.app/)** · [Website source](https://github.com/gulshanhex/pmdconverter-site) · [Releases](https://github.com/gulshanhex/pmdconverter/releases) · [Wiki](https://github.com/gulshanhex/pmdconverter/wiki)

## Choose the right tool

| Your goal | Best starting point |
| --- | --- |
| Convert without installing anything | [Official browser tools](https://pmdconverter.app/) |
| Convert many PDF pages or images with a script | [Node CLI tutorial](docs/tutorials/cli.md) |
| Add conversion to a Node.js or browser app | [JavaScript module tutorial](docs/tutorials/javascript.md) |
| Use an independent Python package (no Node) | [Python tutorial](python/README.md) |
| Use Android / Termux | [Termux setup and real workflows](docs/termux.md) |
| Recover a PageMaker PMD, PM6 or P65 into PDF, Word or images | [Browser recovery walkthrough](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/) |
| Learn the installed browser interface | [Numbered local browser guide](docs/tutorials/local-web.md) |
| Make a new editable design before PMD export | [Design Studio guides](https://pmdconverter.app/tutorials/design-studio/) |

## Reverse PageMaker conversion in the browser

- [PMD to PDF](https://pmdconverter.app/pmd-to-pdf-converter/)
- [PMD to Word](https://pmdconverter.app/pmd-to-word-doc-docx-converter/)
- [PMD to images](https://pmdconverter.app/pmd-to-image-jpg-png-svg-converter/)
- [PM6 recovery](https://pmdconverter.app/pagemaker-6-pm6-file-converter/) and [P65 recovery](https://pmdconverter.app/pagemaker-6-5-p65-file-converter/)

The engine recognizes PMD Converter's own image-based output and blank templates and has a separate browser-local WebAssembly import path for supported native PageMaker files. The native importer is best-effort: check recovered fonts, linked graphics, layout and page order. Use visual PDF/DOCX/RTF or a text-only DOCX when native text was recovered; the latter does not reconstruct the visual layout. Genuine binary DOC is not exported. PNG, JPEG, SVG, WebP, BMP and TIFF/TIF output are supported, with ZIP for multiple images. The reverse module operates in modern browsers; the hosted UI performs the existing availability check but does not upload publications. The installed browser workspace supports offline import/export. No native Python or command-line reverse API is claimed.

```js
import { parsePmd, exportReverse } from 'pmd-converter/reverse';
const document = await parsePmd(await file.arrayBuffer());
const { blob, filename } = await exportReverse(document, 'pdf', { dpi: 150, filename: file.name });
// Download the Blob with filename after inspecting the recovered page previews.
```

See [generated reader details](docs/generated-pmd-reverse-reader.md) and [the browser recovery tutorial](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/) for constraints.

## Three ways to use PMD Converter

1. **CLI** — `pmd-converter` (or `pmdconverter`) opens the interactive terminal toolbox. `pmd-converter convert input.pdf -o output.pmd` handles scripted conversion, with `templates`, `inspect`, `doctor` and `word` alongside it. See [Your terminal toolbox](#your-terminal-toolbox).
2. **Simple web UI** — run `pmd-converter web` (or `npm start` from a source checkout) to serve the local browser workspace on loopback. A source checkout without a bundled site snapshot serves the lightweight standalone converter in `public/tool/`, which includes links to [pmdconverter.app](https://pmdconverter.app/) and this GitHub repository. Release builds serve the full offline site snapshot in `public/app/`. See [Local browser workspace and Design Studio](#local-browser-workspace-and-design-studio).
3. **Reusable module** — install the package locally and import `pmd-converter` in browser apps or `pmd-converter/node` in Node.js (`openPdfNode`, `convertImageNode`, `inspectPmd`). Low-level binary/geometry subpaths and the native Python package in `python/` are included. See [JavaScript APIs](#javascript-apis).

![The interactive PMD Converter dashboard](docs/screenshots/cli-dashboard.png)

## Install with visible progress

Install Node.js **24.22.3 or newer**, npm, and Git first. Internet is needed for the first installation. **The installed CLI, native Python API and locally served browser workspace can convert without an internet connection after installation.** The JavaScript browser API can run offline when its application and engine assets are available locally. The hosted PWA separately verifies its online engine before conversion/export.

macOS / Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmd-converter
```

The installer prints four numbered steps, dependency output, verification results, a version number and **INSTALLATION COMPLETE**. A failed step exits with an error and does not print a success message. An existing non-Git install directory is never deleted.

From a Git checkout (all platforms):

```sh
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
node scripts/setup.mjs
npm run cli
```

Setup prints elapsed times and a “Still running” heartbeat for slow steps. Its default launcher is `npm run cli`; cloning/installing locally does not automatically put `pmd-converter` on PATH. To install that global command:

```sh
npm install --global . --foreground-scripts
pmd-converter doctor
```

Windows PowerShell:

```powershell
irm https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.ps1 | iex
```

Or run `install.cmd` inside a checkout. The PowerShell installer shows its actual command path and tells you when that folder needs adding to PATH.

![Actual setup output with completed checks](docs/screenshots/cli-setup.png)

## Install a release asset

Download `pmd-converter-1.4.1.tgz` from [Releases](https://github.com/gulshanhex/pmdconverter/releases), open a terminal in its download folder, then run each command separately:

```sh
npm install --global ./pmd-converter-1.4.1.tgz --foreground-scripts
pmdconverter doctor
pmd-converter studio
```

The tarball is a standard npm package with `package.json`, module exports and both CLI `bin` entries; registry publication is not required. This command installs the downloaded asset, not a similarly named registry package. Node and npm are required, and dependency installation needs internet. The commands must be on your npm global PATH (`npm prefix -g`; `bin/` on macOS/Linux). If unavailable, use the full launcher path in that folder. Avoid joining the three commands into one line.

In Windows PowerShell, use `npm.cmd`, `pmdconverter.cmd` and `pmd-converter.cmd` for the same three commands; this also avoids PowerShell script-policy restrictions. No execution-policy change is needed.

## Your terminal toolbox

Run `pmd-converter` or `pmdconverter` for the same arrow-key dashboard. Both command names are installed by npm and the remote installers. Enter chooses a tool; Ctrl+C cancels. Colors respect `NO_COLOR` / `--no-color`; redirected commands use plain text.

| Tool | Command |
| --- | --- |
| Guided dashboard | `pmd-converter` |
| PDF or image conversion | `pmd-converter convert input.pdf -o pages.zip` |
| Batch files | `pmd-converter convert a.png b.jpg -o images.zip` |
| Selected PDF pages | `pmd-converter convert book.pdf --pages 1-3,5 --out-dir pages` |
| Blank presets | `pmd-converter templates` |
| Save a blank PMD | `pmd-converter templates a4-portrait -o blank.pmd` |
| Inspect container/dimensions | `pmd-converter inspect design.pmd` |
| Local browser workspace | `pmd-converter web` |
| Open local Design Studio | `pmd-converter studio` |
| Installation checks | `pmd-converter doctor` |

The original `pmd-converter input.png --output output.pmd` syntax still works. Use `--dpi auto` or `24..300`, `--quality 1..100`, `--preset a4-portrait` (image input only), and `--placement margins|uniform|full|template`. Existing output files need `--force` to replace. `--json` returns one final machine-readable result and uses a nonzero exit code on failure.

Encrypted PDFs: use the dashboard’s masked password prompt, or set `PMD_PASSWORD` in your process environment. Passwords are not put in command-line arguments. A multi-page PDF needs ZIP output or an output folder; each page produces a separate PMD.

## Local browser workspace and Design Studio

Choose **Word → PMD (DOC / DOCX)** in the terminal toolbox, or run `pmd-converter word`. This opens the bundled local Word converter in your browser for DOC/DOCX preview, page selection and PMD/ZIP export. It works offline after installation; it is a browser launcher, not a native command-line Word renderer.

Choose **Text** to type on the canvas. Double-click an existing text frame or select it and choose **Edit text**. Use **Ctrl/Cmd+Enter** to finish. Choose a system font or import a local TTF/OTF file to carry it with the draft and backup.

Choose **Custom page size** or **Page setup** for width/height in mm, inches or points, orientation and optional artwork scaling. Custom dimensions survive undo, autosave and project backups.

Right-click the canvas, a layer or a page for **Quick actions**, or use its toolbar button on a phone. Copy/cut/paste between pages of the same draft, duplicate, lock/hide, reorder, insert elements, adjust pages, undo, preview/export or save a backup. Shift+F10 opens the canvas menu; arrows navigate and Escape closes it. Text fields retain normal browser editing actions.

Use **Line** for solid, dashed or dotted rules. Enable **Transparent fill** for outline-only shapes. Layer opacity runs from 0% to 100%. **Fit page** and zoom up to 500% change the view while preserving print dimensions.

```sh
pmd-converter web
# or: npm run web
# or: ./start-web.sh 4177
pmd-converter studio --port 4178 --no-open
```

Open the printed `http://127.0.0.1:PORT/` URL; The launcher opens the Studio route automatically; use the displayed URL if your browser does not open. Keep the terminal running. There is no Astro build or Python server required on the installed machine. The server listens on loopback only and does not accept document uploads. `--no-open` is useful over SSH and in Termux.

![The installed browser workspace with six tools](docs/screenshots/local-web.png)

See the [numbered installed browser tutorial](docs/tutorials/local-web.md) for PDF/image/Word conversions, separate blank and Editorial templates, actual phone/desktop Studio controls and right-click/touch Quick actions.

The release contains a built snapshot of the [site repository](https://github.com/gulshanhex/pmdconverter-site). Its installed runtime skips the hosted online verification and service worker. Drafts autosave in IndexedDB for that browser, host and port. Keep the same port to return to drafts; use **Download project backup** to transfer projects between origins or devices.

Design Studio supports ten publication categories, independent pages/sides, text, imported images, shapes, numeric positioning, dragging/resizing, layer order, undo/redo, guides and preview. A two-sided visiting card exports `front.pmd` and `back.pmd` in a ZIP. **The Studio draft keeps editable elements; every exported PMD page contains one image.** The gallery includes 50 publication families and 100 editable editions across ten categories, including Editorial-purpose layouts; these are separate from the 22 blank native PMD presets. Lock/hide layers, duplicate pages and use the phone panel controls. Replace sample copy before printing. For current feature-by-feature instructions, use the [desktop Studio tutorial](https://pmdconverter.app/tutorials/design-studio-desktop/), [phone Studio tutorial](https://pmdconverter.app/tutorials/design-studio-phone/), [photo crop](https://pmdconverter.app/tutorials/design-studio-photo-crop/), [editing and arranging](https://pmdconverter.app/tutorials/design-studio-edit-and-arrange/) and [saving/exporting](https://pmdconverter.app/tutorials/design-studio-save-and-export/). The `public/app` bundle is a snapshot, so its version may differ from the continuously deployed official site.

The small HTML/CSS/JS converter under `public/tool/` is retained as a fallback for source development and links to the official site and GitHub repository. The older `web/` entry point remains available for compatibility; the supported launcher is `pmd-converter web`.

## JavaScript APIs

In your application folder, install the release tarball locally with `npm install /path/to/pmd-converter-1.4.1.tgz`, or install the versioned GitHub package. A global installation provides terminal commands; local installation lets normal package imports resolve in your project.

Browser (serve the bundled `public/assets/pdfjs/` and `public/assets/templates/` on the same origin):

```js
import { openPdf, convertImageToPmd } from 'pmd-converter';
const pdf = await openPdf(file, { pdfjsPath: '/assets/pdfjs/', templatesPath: '/assets/templates/' });
try {
  const result = await pdf.convertPage(1);
  // result.bytes is a Uint8Array publication.
} finally {
  await pdf.close();
}
```

Node, without a browser or server:

```js
import { openPdfNode, convertImageNode } from 'pmd-converter/node';
import { writeFile } from 'node:fs/promises';
const result = await convertImageNode('photo.jpg', { dpiPreset: 150 });
await writeFile('photo.pmd', result.bytes);
const pdf = await openPdfNode('book.pdf');
try {
  const page = await pdf.convertPage(1);
  await writeFile('page-1.pmd', page.bytes);
} finally {
  await pdf.close();
}
```

See the [complete JavaScript integration tutorial](docs/tutorials/javascript.md) for file inputs, page selections, custom options and failure handling.

The browser and Node APIs share rendering/export logic and the binary writer. Node uses PDF.js’s legacy build and native canvas; image decoding applies EXIF orientation before choosing the page geometry. No API call performs hosted online verification.

## Python and Termux

The [native Python package](python/README.md) converts images with Pillow and PDFs with PDFium, with no Node or JavaScript subprocess. Its existing `convert_image` interface is preserved. See [Termux notes](docs/termux.md) for Android setup and native-module considerations.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install ./python
python -m pmd_converter input.png --output output.pmd
```

## Verify or rebuild a release

```sh
npm ci --foreground-scripts
npm run check
npm run doctor
python3 -m py_compile python/pmd_converter/*.py
```

The checked-in local app is generated from the companion site. To refresh it after building that repo:

```sh
npm run bundle:web -- ../pmdconverter-site/dist
```

See [CLI tutorial](docs/tutorials/cli.md), [JavaScript tutorial](docs/tutorials/javascript.md), [architecture](docs/architecture.md), [installation troubleshooting](docs/installation.md), and [verification / changed-file map](docs/verification.md). Tests validate rendered output and PMD container geometry; the project owner has also manually confirmed that generated PMD files and all shipped blank templates open natively in Adobe PageMaker 7.

MIT. Bundled assets and native dependencies retain their own licenses; see [THIRD_PARTY.md](THIRD_PARTY.md).

## Current interface captures

![Current PDF web workspace](docs/screenshots/site-home.png)

Numbered screenshots and matching feature explanations for every installed tool are in the [local browser walkthrough](docs/tutorials/local-web.md).

![Image converter](docs/screenshots/image-tool.png)

![Word converter](docs/screenshots/word-tool.png)

![Studio quick actions](docs/screenshots/studio-quick-actions.png)

Web/Studio images are actual interface captures using synthetic sample content. CLI images preserve actual PTY output rendered in a terminal, rather than invented transcripts.

Choose **Word → PMD (DOC / DOCX)** in the CLI toolbox or run `pmd-converter word` to open the bundled local Word browser tool.

![Actual Word converter launcher](docs/screenshots/cli-word.png)

See the [CLI tutorial](docs/tutorials/cli.md) for the current command walkthrough and verification screenshots. The [official tool guides](https://pmdconverter.app/tutorials/) illustrate hosted browser controls; the local packaged snapshot has the same supported workflows with its installed/offline runtime marker.

[![Reverse recovery in the browser](docs/screenshots/reverse-desktop-preview.webp)](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/)

### Browser workspace v1.5.1

[Open PMD Converter](https://pmdconverter.app/). The installed browser workspace now has separate PDF, Word and image tools for each of PMD, PM6 and P65; the legacy cards appear last. All six supported input families show a warning and then transfer the selected file locally to the matching converter; PMD/PM6/P65 mismatches retain the output family. Mixed batches show links and unsupported input stays on the current page. This is a browser UI improvement, not a new native CLI/Python conversion capability. No publication is uploaded; hosted availability verification and native fidelity limits remain unchanged.

[PM6 to PDF](https://pmdconverter.app/pm6-to-pdf-converter/) · [PM6 to Word](https://pmdconverter.app/pm6-to-word-doc-docx-converter/) · [PM6 to Images](https://pmdconverter.app/pm6-to-image-jpg-png-svg-converter/) · [P65 to PDF](https://pmdconverter.app/p65-to-pdf-converter/) · [P65 to Word](https://pmdconverter.app/p65-to-word-doc-docx-converter/) · [P65 to Images](https://pmdconverter.app/p65-to-image-jpg-png-svg-converter/)

### Browser workspace v1.5.2

[Open the live toolkit](https://pmdconverter.app/). The packaged browser workspace now uses the same file-picker, preview, export controls and responsive theme for forward and reverse converters. The 15 tool identities share matching icons across cards, navigation and page heroes. Nine original rendered 3D transparent WebPs and new numbered recovery screenshots are included. Keep generated PMD sample and native recovery distinct; 6.x/7 native fidelity limits and the original Node/Python APIs remain unchanged. [Phone and desktop recovery guide](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/) · [Choosing a recovery format](https://pmdconverter.app/blog/pmd-pm6-p65-converter-pdf-word-images/).

[![Desktop browse and sample controls](https://github.com/gulshanhex/pmdconverter/blob/main/docs/screenshots/reverse-desktop-browse.webp)](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/)
