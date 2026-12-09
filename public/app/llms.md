# PMD Converter

> Browser-local PDF, Word DOC/DOCX and image to Adobe PageMaker 7 PMD conversion, blank page templates, and an editable PMD Design Studio. Open-source MIT tools.

The hosted web application processes documents in the browser. Each exported PMD page contains one image; PDF text is not reconstructed as editable PageMaker text. Studio drafts retain editable text, shapes, image crops, pages and sides.

## Tools
- [PDF to PMD converter](https://pmdconverter-site.joanyadams3.workers.dev/): Select PDF pages, preview, export individual PMDs or a ZIP.
- [Word to PMD converter](https://pmdconverter-site.joanyadams3.workers.dev/word-to-pmd-converter/): Convert DOC and DOCX locally to PDF preview, select pages and export PMDs or ZIP.
- [Image to PMD converter](https://pmdconverter-site.joanyadams3.workers.dev/image-to-pmd-converter/): Convert images into PageMaker publications.
- [PMD Design Studio](https://pmdconverter-site.joanyadams3.workers.dev/pmd-design-studio/): Create newspaper, visiting card, ID card, brochure, flyer, poster, certificate, invitation, letterhead and newsletter layouts.
- [22 PageMaker 7 blank templates](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/): Verified page sizes, exact twips and direct PMD downloads.

## Tutorials
- [Create and Recover a Layout in PMD Design Studio](https://pmdconverter-site.joanyadams3.workers.dev/tutorials/design-studio/): Design cards, newspapers, brochures and more with editable local drafts, automatic recovery, project backups and exact-size PageMaker exports.
- [Install PMD Converter with Clear Setup Feedback](https://pmdconverter-site.joanyadams3.workers.dev/tutorials/install-self-hosted-tools/): Install the terminal toolbox, packaged offline web app, Design Studio and native Python package with visible progress and verification.
- [Convert Word to PMD: DOC and DOCX to PageMaker](https://pmdconverter-site.joanyadams3.workers.dev/tutorials/word-to-pmd-converter/): Render DOC or DOCX locally, inspect pages and export PageMaker 7 PMD files or a ZIP, including Hindi text, tables and embedded images.
- [Use the PMD Converter Terminal Toolbox](https://pmdconverter-site.joanyadams3.workers.dev/tutorials/pmd-converter-terminal-cli/): Install with visible progress, use the color dashboard, convert PDF pages and images, export templates, and launch the offline web app or Design Studio.
- [Use PMD Converter as a JavaScript Module in Your Own App](https://pmdconverter-site.joanyadams3.workers.dev/tutorials/javascript-pmd-converter-module/): Install and integrate pmd-converter as an open-source MIT-licensed ES module or low-level OLE2/CFB writer in any browser application with custom asset paths and ZIP batching.
- [How to Convert a PDF to .pmd and Open It in Adobe PageMaker 7](https://pmdconverter-site.joanyadams3.workers.dev/tutorials/convert-pdf-to-pmd-and-open-in-pagemaker-7/): Convert single or multi-page PDFs into one-page PageMaker 7 (.pmd) publications in your browser, understand image-based output, and inspect guides in PageMaker 7.
- [Export a page range from several PDFs](https://pmdconverter-site.joanyadams3.workers.dev/tutorials/export-selected-pages/): Select pages from two PDFs, keep separate ranges for each file and download the successful PageMaker publications together as a ZIP.

## Guides
- [Choosing PageMaker 7 Page Sizes, Blank Templates, and Margin Modes](https://pmdconverter-site.joanyadams3.workers.dev/blog/choosing-pagemaker-7-page-sizes-and-margins/): How to pick between Inside Margin Box, Uniform 0.5 in, and Full Page placement, handle Portrait vs Landscape PDFs, and download standalone blank .pmd templates.
- [How PMD Converter Builds Native PageMaker 7 Files in Your Browser](https://pmdconverter-site.joanyadams3.workers.dev/blog/how-browser-local-pdf-to-pmd-works/): Inside the browser-local OLE2/CFB binary writer, twips coordinate geometry, dual JPEG + RGB TIFF embedding, and adaptive 109-sector DPI solver.
- [What You Can Change in an Image-Based .pmd File (and What Stays Flattened)](https://pmdconverter-site.joanyadams3.workers.dev/blog/what-you-can-change-in-an-image-based-pmd/): Understand how rasterized PDF pages behave as placed graphic frames in Adobe PageMaker 7, what layout edits work smoothly, and when to edit the source PDF first.

## Privacy, storage and offline tools
No document-upload conversion endpoint is used. Studio projects and original images autosave in IndexedDB on the current browser origin. Project backups include editable data and image assets and import as new drafts. Use backups to move from a temporary hosting domain to a permanent domain.
The hosted PWA verifies a live same-origin endpoint before conversion/export. Installed CLI, module, local static HTML/CSS/JS workspace and local Studio work offline after installation. Native Python image/PDF conversion uses Pillow and PDFium without Node. Word conversion and the visual editor require a browser. Both pmdconverter and pmd-converter launch the terminal toolbox.
A double-sided visiting card exports front.pmd and back.pmd at 85 × 55 mm. Each side remains editable in its Studio draft. The gallery includes 50 editable starter designs across ten categories; placeholder contact details must be replaced before printing.

## Project sources
- [Engine, CLI and offline app](https://github.com/gulshanhex/pmdconverter)
- [Website and Studio source](https://github.com/gulshanhex/pmdconverter-site)
- [FAQ](https://pmdconverter-site.joanyadams3.workers.dev/faq/)
- [Privacy](https://pmdconverter-site.joanyadams3.workers.dev/privacy/)
- [Sitemap index](https://pmdconverter-site.joanyadams3.workers.dev/sitemap-index.xml)
- [Full Markdown guide](https://pmdconverter-site.joanyadams3.workers.dev/llms.md)

## Template reference
- [A4 Portrait](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/a4-portrait/): 210.0 × 297.0 mm; 11906 × 16838 twips.
- [A3 Portrait](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/a3-portrait/): 297.0 × 420.0 mm; 16838 × 23811 twips.
- [A5 Portrait](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/a5-portrait/): 148.0 × 210.0 mm; 8391 × 11906 twips.
- [Tabloid](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/tabloid/): 279.4 × 431.8 mm; 15840 × 24480 twips.
- [US Letter Portrait](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/us-letter-portrait/): 215.9 × 279.4 mm; 12240 × 15840 twips.
- [US Legal Portrait](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/us-legal-portrait/): 215.9 × 355.6 mm; 12240 × 20160 twips.
- [B5](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/b5/): 176.0 × 250.0 mm; 9978 × 14173 twips.
- [Custom 173 × 241 mm](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/custom-173x241mm/): 173.0 × 241.0 mm; 9808 × 13663 twips.
- [Letter Half](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/letter-half/): 139.7 × 215.9 mm; 7920 × 12240 twips.
- [Legal Half](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/legal-half/): 177.8 × 215.9 mm; 10080 × 12240 twips.
- [Magazine Standard](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/magazine-standard/): 212.7 × 276.2 mm; 12060 × 15660 twips.
- [Magazine Narrow](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/magazine-narrow/): 206.4 × 276.2 mm; 11700 × 15660 twips.
- [Magazine Wide](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/magazine-wide/): 228.6 × 276.2 mm; 12960 × 15660 twips.
- [Magazine Broad](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/magazine-broad/): 254.0 × 304.8 mm; 14400 × 17280 twips.
- [Compact Disc Insert](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/compact-disc-insert/): 119.9 × 120.6 mm; 6800 × 6840 twips.
- [Browser Small (500×335)](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/browser-small-500x335/): 176.4 × 118.2 mm; 10000 × 6700 twips.
- [Browser Large (600×450)](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/browser-large-600x450/): 211.7 × 158.8 mm; 12000 × 9000 twips.
- [VGA 640 × 480](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/vga-640x480/): 225.8 × 169.3 mm; 12800 × 9600 twips.
- [SVGA Slide 800 × 600](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/svga-slide-800x600/): 282.2 × 211.7 mm; 16000 × 12000 twips.
- [XGA 1024 × 768](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/xga-1024x768/): 361.2 × 270.9 mm; 20480 × 15360 twips.
- [NTSC Video 648 × 486](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/ntsc-video-648x486/): 228.6 × 171.4 mm; 12960 × 9720 twips.
- [PAL Video 768 × 576](https://pmdconverter-site.joanyadams3.workers.dev/pagemaker-7-blank-templates/pal-video-768x576/): 270.9 × 203.2 mm; 15360 × 11520 twips.
