# Independent Python converter

Python converts images and PDFs locally through Pillow and PDFium and writes the
PageMaker binary directly. Node, npm, JavaScript subprocesses, a browser and a
network connection are **not required after installation**. The former
`pmd-converter-bridge` distribution name and `convert_image()` positional API are
retained so existing installations can upgrade.

## Install

Use Python 3.9 or newer. From the repository root:

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install ./python
```

On Windows use `py -m venv .venv` and `.venv\Scripts\Activate.ps1` in PowerShell,
or `.venv\Scripts\activate.bat` in CMD. A compatible Pillow and pypdfium2 wheel is
required; this release is tested on macOS ARM64 and Linux in CI. Android/Termux
PDFium binaries and native PageMaker opening require separate platform checks.
To install offline, download this package and its platform-specific dependency
wheels on a connected machine, then install with `pip --no-index --find-links`.

## CLI

```bash
python -m pmd_converter input.png --output output.pmd
pmd-converter-python photo.jpg --output photo.pmd --dpi 150 --quality 92
python -m pmd_converter document.pdf --output pages.zip
python -m pmd_converter document.pdf --output page-2.pmd --pages 2
python -m pmd_converter document.pdf --output selection.zip --pages 1,3-5
```

The old `input --output --dpi --quality` CLI arguments continue to work.
`--placement` accepts `margins` (default), `uniform`, `full` or `template`.
`--password` opens an encrypted PDF. A multi-page selection requires `.zip`;
ZIP files contain a separate PMD for each selected page. Existing output files
are protected by default, as in the old CLI. Use `--force` or API
`overwrite=True` to replace an output atomically after successful conversion.

## Python API

```python
from pmd_converter import convert_image, convert_pdf

path = convert_image("photo.png", "photo.pmd", dpi=150, quality=92)
path = convert_pdf("book.pdf", "pages.zip", pages="1,3-5", dpi=120)
path = convert_pdf("book.pdf", "page.pmd", pages=[2], placement="full")
```

Both functions return a `pathlib.Path`. For compatibility `convert_image()` also
accepts a `.pdf` filename. `converter_command()` remains importable and returns
the Python CLI path, or the current Python interpreter (which requires
`-m pmd_converter` when invoked). Conversion functions never call that helper or
launch another executable.

## Output and limits

Each nonblank PMD page contains one rendered image; PDF text is preserved
visually, not as editable PageMaker text. Fonts embedded in a PDF are rendered
by PDFium; missing source fonts can change the appearance. Image EXIF
orientation and transparency are handled locally, with a white page background.
PDF form fields and annotations are included by default; the API can pass
`include_annotations=False`.

The writer uses the same geometry, margins, TIFF strip layout, JPEG preview and
CFB stream format as the JavaScript engine. It packages the same checksum-verified
image skeleton and 22 native blank templates. Matching white PDF pages use their
native blank template. Other pages are capped near 2.18 million rendered pixels
and adapt resolution if the PMD container capacity is exceeded. Oversized pages
are proportionally reduced to PageMaker's coordinate range. Images are limited
to 40 megapixels before decoding; inputs to 100 MB and PDFs to 1,000 pages. PDFs
are rendered one page at a time. PDFium does not expose PDF `/UserUnit` through
its high-level size API; PDFs using that unusual feature need size verification.

## Test and build

```bash
python -m pip install ./python build
python -m unittest discover -s python/tests -v
python -m build ./python --outdir dist/python
```

After changing the reference templates, run `python python/scripts/sync-assets.py`
before rebuilding. This verifies the source checksums and refreshes the bundled
assets and notices.

The suite checks embedded TIFF/JPEG pixels and geometry, transparency, EXIF,
PDF page selection/ZIP output, blank templates, invalid input, atomic failure,
decode limits and the CLI with no Node on `PATH`. When Node is available, it also
compares all four placements byte-for-byte against the reference JS writer using
identical raster encodings. It skips that optional reference comparison without
Node. Release validation additionally installs a built wheel in a fresh virtual
environment outside the checkout and runs the suite with an empty `PATH`.

Pillow uses the [MIT-CMU license](https://github.com/python-pillow/Pillow/blob/main/LICENSE).
pypdfium2 uses Apache-2.0/BSD-3-Clause; its binary wheels include PDFium and its
own third-party notices. Preserve the licenses installed with these dependencies.
See [Python notices](THIRD_PARTY.md) for bundled asset provenance.
