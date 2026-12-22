# PMD Converter engine and offline toolbox

Convert PDF or images to Adobe PageMaker 7 PMD locally from a terminal, JavaScript, Python, or the bundled browser workspace. Local Word and Design Studio are browser workflows, not native CLI or Python Word/PMD editors. If you just want to convert a file without installing software, [open the website](https://pmdconverter.app/).

| I want to… | Start here |
| --- | --- |
| Install the CLI or offline browser app | [Setup](Setup) |
| Convert a PDF, image, or batch; open local Word or Studio | [Usage](Usage) |
| Run conversions from JavaScript or Node.js | [JavaScript integration](https://github.com/gulshanhex/pmdconverter/blob/main/docs/tutorials/javascript.md) |
| Run conversions from my own program without Node | [Native Python](Native-Python) |
| Install and operate on Android / Termux | [Termux](Termux) |
| Integrate the JavaScript engine or ship a release | [Developer guide](Developer-guide) |
| Fix an install, recover a draft, or report a failure | [Troubleshooting](Troubleshooting) |
| Check a generated file on a real PageMaker 7 machine | [PageMaker verification](PageMaker-verification) |

**What you get:** one rendered artwork image per PMD page. The file is not a reconstruction of native editable PageMaker objects; keep a Studio backup to retain editable layers.

[Source](https://github.com/gulshanhex/pmdconverter) · [Published downloads](https://github.com/gulshanhex/pmdconverter/releases) · [Website and Studio Wiki](https://github.com/gulshanhex/pmdconverter-site/wiki)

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
