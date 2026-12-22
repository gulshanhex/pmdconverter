# CLI and local browser workflows

Choose **CLI** for scripts, **local web** for preview and Word/Studio, or **[Native Python](Native-Python)** for PDF/image conversion without Node. Run `pmd-converter --help` to see the options supported by your installed version. Follow the numbered [CLI walkthrough with actual command screenshots](https://github.com/gulshanhex/pmdconverter/blob/main/docs/tutorials/cli.md). All installation and input costs differ by supported platform; each converter processes documents locally.

```sh
pmdconverter convert photo.jpg --output photo.pmd
pmdconverter convert book.pdf --pages 1-3,5 --out-dir pages
pmdconverter convert a.png b.jpg --output images.zip
pmdconverter templates a4-portrait --output blank.pmd
pmdconverter inspect photo.pmd
pmdconverter web --no-open
pmdconverter studio --no-open
```

Both `pmdconverter` and `pmd-converter` launch the same toolbox. Existing outputs need `--force`; use `--json` for machine-readable results. Encrypted PDF passwords can be provided through `PMD_PASSWORD` or the dashboard's masked prompt.

## Node and browser integration

Use the [JavaScript module tutorial](https://github.com/gulshanhex/pmdconverter/blob/main/docs/tutorials/javascript.md) for package imports, image/PDF conversion, page selection and disposal, output geometry and browser asset hosting.

## Python

```sh
python -m pmd_converter photo.png --output photo.pmd
python -m pmd_converter book.pdf --output pages.zip
```

The Python API preserves `convert_image`; see [API examples](https://github.com/gulshanhex/pmdconverter/blob/main/python/README.md) for current options and PDF page selection.

## Word and browser tools

Preview the actual page layout before exporting. For DOC files that can only be read as plain text, save as DOCX or export a PDF from Word to preserve the layout.

Open the installed workspace and choose Word to PMD. DOC/DOCX renders locally to PDF, then shares the PDF preview, page selection and PMD/ZIP pipeline. Check fonts and pagination before export. The hosted version downloads fixed app assets and verifies the online runtime before conversion; it does not upload document contents. The installed loopback app can work offline after installation.

## Studio

Design Studio creates new layouts from scratch or from a Studio starter design. It reopens its own drafts and `.pmd-studio.json` backups, but it cannot open, import, or edit existing `.pmd` files. Export creates a new PMD with one flattened image per Studio page.

Each Studio export produces one flattened image per PMD page. In PageMaker, a successfully opened export is meant to be moved or resized as a whole graphic; new text and shapes can be added as separate objects. See [what you can edit after export](PageMaker-verification#what-you-can-edit-after-export).

[Troubleshooting](Troubleshooting) · [Browser tutorials](https://pmdconverter.app/tutorials/)

## Editable publications, Editorial and blank pages

The gallery has 50 publication families and 100 editable editions. Search the gallery or select the Editorial purpose to find editorial-style layouts. Choose an editable edition to modify its own text, photos and shapes. Blank PMD templates are 22 native empty sheet presets, not editable gallery designs. Start a blank Studio layout from its page-size controls.

For numbered step-by-step controls on both layouts, see [Desktop Studio](https://pmdconverter.app/tutorials/design-studio-desktop/) and [Phone Studio](https://pmdconverter.app/tutorials/design-studio-phone/) guides.

## Page setup and precise placement

Choose **Custom page size** on Studio home or **Page setup** in a draft. Set width/height in mm, inches or points, switch orientation and choose whether to scale artwork. The change applies to every side/page and supports undo, autosave and backup recovery. Turn on **Snap** for a 1, 5 or 10 pt grid; Alt temporarily bypasses snapping. Guides and grid do not appear in exported PMDs.

## Navigation and phone layout

The current section has a colored navigation pill. The sun/moon icon switches theme and keeps the preference on this device. Breadcrumbs appear above the page content. On phones the right-side menu uses 75% of the screen width and scrolls when needed. Template cards have separate Design and Download buttons; precise specifications stay on the detail page. Conversion options are collapsed on narrow layouts so the file picker appears first.

## Right-click and touch quick actions

Right-click a canvas element, layer or page tab, or use the Quick actions toolbar button on a phone. Copy/cut/paste layers between pages of the same draft; duplicate, lock/hide, reorder, insert elements, adjust pages, undo/redo, fit, preview/export and save an editable backup. Shift+F10 opens the canvas menu, arrow keys navigate, and Escape or Close dismisses it. Text inputs retain the browser editing menu. Photos and fonts are preserved through saves and backups, including older Blob-based drafts.

## More editing and export

The refreshed Studio includes visual color tools, crop mode and aspect-ratio presets, alignment, arrange and layer lock/hide controls, multi-selection, equal spacing, rotation, backup management and page-range/filename controls. Use the actual [photo crop guide](https://pmdconverter.app/tutorials/design-studio-photo-crop/), [edit and arrange guide](https://pmdconverter.app/tutorials/design-studio-edit-and-arrange/) and [save/export guide](https://pmdconverter.app/tutorials/design-studio-save-and-export/) rather than assuming desktop button placement on a phone. Studio exports are flattened page images; continue editing from the saved draft or backup. The installed site snapshot may differ from the live site as it is updated by releases.

## Word from the terminal toolbox

Choose **Word → PMD (DOC / DOCX)** or run `pmd-converter word`. This launches the bundled local Word browser page for DOC/DOCX rendering, preview, page selection and PMD/ZIP export. It works offline after installation. It is not a native command-line Word renderer; native Python continues to handle image/PDF conversion independently.

[Official site](https://pmdconverter.app/) · [Browser tutorials](https://pmdconverter.app/tutorials/)

## Browser-local recovery of existing PageMaker files

[Open PMD Converter](https://pmdconverter.app/) or the installed browser workspace. Use [PMD to PDF](https://pmdconverter.app/pmd-to-pdf-converter/), [PMD to Word](https://pmdconverter.app/pmd-to-word-doc-docx-converter/), or [PMD to image](https://pmdconverter.app/pmd-to-image-jpg-png-svg-converter/). The [PM6](https://pmdconverter.app/pagemaker-6-pm6-file-converter/) and [P65](https://pmdconverter.app/pagemaker-6-5-p65-file-converter/) pages are experimental legacy import entry points.

Select a file (up to 64 MiB), review recovered pages and warnings, then choose an output. Visual PDF, DOCX and Word-compatible RTF preserve the recovered appearance as page images; native text can be exported separately to DOCX when available. Genuine binary DOC is not supported. Image formats: PNG, JPG/JPEG, SVG, WebP, BMP, TIFF/TIF; multi-page image outputs are ZIP archives. Native recovery can omit artwork, substitute fonts or change placement; inspect every page before printing. Generated PMD Converter pages are flattened and cannot recover original editable objects. This is not an existing PMD editor or a new Python/CLI reverse API. Hosted export uses its availability check, not document uploads; the installed browser workspace can run offline.

[Numbered phone and desktop recovery guide](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/)

### Browser workspace v1.5.1

[Open PMD Converter](https://pmdconverter.app/). The installed browser workspace now has separate PDF, Word and image tools for each of PMD, PM6 and P65; the legacy cards appear last. All six supported input families show a warning and then transfer the selected file locally to the matching converter; PMD/PM6/P65 mismatches retain the output family. Mixed batches show links and unsupported input stays on the current page. This is a browser UI improvement, not a new native CLI/Python conversion capability. No publication is uploaded; hosted availability verification and native fidelity limits remain unchanged.

[PM6 to PDF](https://pmdconverter.app/pm6-to-pdf-converter/) · [PM6 to Word](https://pmdconverter.app/pm6-to-word-doc-docx-converter/) · [PM6 to Images](https://pmdconverter.app/pm6-to-image-jpg-png-svg-converter/) · [P65 to PDF](https://pmdconverter.app/p65-to-pdf-converter/) · [P65 to Word](https://pmdconverter.app/p65-to-word-doc-docx-converter/) · [P65 to Images](https://pmdconverter.app/p65-to-image-jpg-png-svg-converter/)

### Browser workspace v1.5.2

[Open the live toolkit](https://pmdconverter.app/). The packaged browser workspace now uses the same file-picker, preview, export controls and responsive theme for forward and reverse converters. The 15 tool identities share matching icons across cards, navigation and page heroes. Nine original rendered 3D transparent WebPs and new numbered recovery screenshots are included. Keep generated PMD sample and native recovery distinct; 6.x/7 native fidelity limits and the original Node/Python APIs remain unchanged. [Phone and desktop recovery guide](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/) · [Choosing a recovery format](https://pmdconverter.app/blog/pmd-pm6-p65-converter-pdf-word-images/).

[![Desktop browse and sample controls](https://github.com/gulshanhex/pmdconverter/blob/main/docs/screenshots/reverse-desktop-browse.webp)](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/)
