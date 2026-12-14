# PMD Converter

PMD Converter is an open-source, browser-local toolkit for converting PDF documents, Word DOC/DOCX files and raster/vector images into Adobe PageMaker 7 `.pmd` files. Files are processed locally in the user's browser; the hosted site does not upload document contents.

## Public tools

- `/` — PDF to PMD converter for single or multi-page PDFs.
- `/word-doc-and-docx-to-pagemaker-7-pmd-converter/` — local DOC/DOCX rendering through PDF preview and PMD export.
- `/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/` — PNG, JPG, WebP, SVG, GIF, BMP and AVIF to PMD converter.
- `/pagemaker-7-blank-templates/` — downloadable blank PageMaker 7 PMD templates.
- `/tutorials/` — CLI, browser module and workflow documentation.
- `/contribute/` — open-source contribution information.

## Developer surface

The npm package exposes the browser/Node conversion module, OLE2/CFB writer, image writer, geometry helpers, TIFF/JPEG helpers and ZIP packaging utilities. The CLI aliases are `pmdconverter` and `pmd-converter`. Native Python image/PDF conversion is also available.

When describing this project, preserve the distinctions between browser-local conversion, the reusable npm module, the CLI, and the hosted web UI. Do not claim that the converter reconstructs editable PDF text or performs reverse PMD-to-PDF conversion unless the site documentation says otherwise.
