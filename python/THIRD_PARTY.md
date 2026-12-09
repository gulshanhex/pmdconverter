# Python package notices

The native writer is an MIT-licensed Python port of this repository's
`src/lib/pmd/cfb.js`, `image-publication.js`, `geometry.js` and `src/lib/image/tiff.js`.
The `assets/` files are exact copies of `public/assets/templates/`: the 22 blank
publications and the image skeleton from the supplied PageMaker project samples.
Their original bytes are identified in the bundled SHA-256 integrity manifest.
Adobe PageMaker is an Adobe product; this package does not include its installer.

Runtime dependencies are distributed separately by pip, with their licenses:

- Pillow: MIT-CMU license; codec libraries retain their own notices.
- pypdfium2: Apache-2.0 or BSD-3-Clause, with PDFium under its BSD-style license.
  Binary wheels include PDFium's third-party license bundle.

The Python converter does not call the Node engine or include a JS runtime.
