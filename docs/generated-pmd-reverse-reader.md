# Generated PageMaker reverse-reader scope

`parseGeneratedPmd(Uint8Array)` reads the exact single-page image-based PMD
documents written by the browser/Node/Python PMD Converter writer and recognizes
the 22 shipped blank PageMaker 7 presets (both uncommitted template bytes and
committed blank output).

- The generated CFB v3 document's regular FAT stream is checked with bounded
  sectors, chain length, storage names, and overlap checks. Template recognition
  uses SHA-256 of invariant writer data and exact shipped blank streams.
- The publication and image bounds are read in twips and converted to points;
  the image is placed at its actual stored position within the white page. The
  inverse preserves the writer's original scaling, including asymmetric template
  placement, not a new fit or stretch.
- Both image chunk tables are checked. The embedded uncompressed RGB TIFF is
  verified against the supported writer format and encoded as a lossless PNG
  data URL for browser-safe SVG. The JPEG is validated structurally and is not
  used as a lower-quality raster fallback.
- The returned single-page SVG includes no external resources. The reader
  does not reconstruct editable text or shape objects from a flattened page.
- Other PageMaker documents must use a separately verified native PMD/PM reader.
  Unknown documents never become an empty successful page.
- Error discriminator: `UNSUPPORTED_GENERATED_PMD` means another reader may
  recognize the input; `INVALID_GENERATED_PMD` means the generated reader found
  malformed container or image data.
- The exact template signature covers the shipped assets used by the current
  writer; generated variants based on unknown templates may need separate
  recognition. This isn't a general PageMaker parser.

Verification: `node --test test/generated-reverse.test.js`.
