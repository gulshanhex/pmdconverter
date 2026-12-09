"""Independent Pillow/PDFium conversion and bundled PageMaker assets."""
from __future__ import annotations

import hashlib
import json
import math
import os
from pathlib import Path
import tempfile
import zipfile
from importlib.resources import files

from PIL import Image, ImageOps

from ._writer import (PublicationTooLarge, blank_publication, image_publication,
                      rounded)

MAX_INPUT_BYTES = 100_000_000
MAX_IMAGE_PIXELS = 40_000_000
MAX_PDF_PAGES = 1000
_ASSETS = files('pmd_converter').joinpath('assets')
_MANIFEST = json.loads(_ASSETS.joinpath('integrity.json').read_text())
_SIZES = None


def asset(name):
    expected = _MANIFEST.get(name)
    if not expected or '/' in name or '\\' in name or '..' in name:
        raise ValueError('Unknown bundled template asset')
    data = _ASSETS.joinpath(name).read_bytes()
    if len(data) != expected['bytes'] or hashlib.sha256(data).hexdigest() != expected['sha256']:
        raise RuntimeError(f'Bundled template checksum failed: {name}. Reinstall the package.')
    return data


def _sizes():
    global _SIZES
    if _SIZES is None:
        _SIZES = json.loads(asset('blank-sizes.json'))
    return _SIZES


def _settings(dpi, quality, placement):
    if dpi is not None and (isinstance(dpi, bool) or not isinstance(dpi, (int, float)) or
                            not math.isfinite(dpi) or not 24 <= dpi <= 300):
        raise ValueError('DPI must be a number from 24 to 300, or None for automatic')
    if isinstance(quality, bool) or not isinstance(quality, int) or not 1 <= quality <= 100:
        raise ValueError('JPEG quality must be an integer from 1 to 100')
    if placement not in ('margins', 'uniform', 'full', 'template'):
        raise ValueError('Unknown placement mode')


def _paths(input_path, output_path):
    source, destination = Path(input_path), Path(output_path)
    size = source.stat().st_size
    if not source.is_file() or not 0 < size <= MAX_INPUT_BYTES:
        raise ValueError('Input must be a nonempty file of at most 100 MB')
    if source.resolve() == destination.resolve():
        raise ValueError('Output must differ from the input file')
    if destination.suffix.lower() not in ('.pmd', '.zip'):
        raise ValueError('Output must have a .pmd or .zip extension')
    return source, destination


def _geometry(point_width, point_height):
    if not all(math.isfinite(n) and n > 0 for n in (point_width, point_height)):
        raise ValueError('Invalid page dimensions')
    width, height = max(1, rounded(point_width * 20)), max(1, rounded(point_height * 20))
    fit = min(1, 32767 / width, 65534 / height)
    if fit < 1:
        width, height = max(1, math.floor(width * fit)), max(1, math.floor(height * fit))
    max_dpi = max(36, min(300, math.floor(72 * math.sqrt(2_180_000 / ((width / 20) * (height / 20))))))
    return width, height, fit, max_dpi


def _encode(render, geometry, dpi, quality, placement, *, blank_templates=False):
    width, height, _, max_dpi = geometry
    start = max_dpi if dpi is None else min(dpi, max_dpi)
    template = asset('image-layout.bin')
    attempts = ((1, quality), (.9, quality), (.8, min(quality, 88)),
                (.7, min(quality, 84)), (.58, min(quality, 80)), (.45, min(quality, 75)))
    for factor, jpeg_quality in attempts:
        actual_dpi = max(24, math.floor(start * factor))
        with render(actual_dpi) as image:
            if blank_templates and all(low == 255 for low, _ in image.getextrema()):
                for dimensions, name in _sizes().items():
                    twips = [int(value) for value in dimensions.split(',')]
                    if abs(twips[0] - width) <= 4 and abs(twips[1] - height) <= 4:
                        return blank_publication(asset(name))
            try:
                return image_publication(template, width, height, image,
                                         actual_dpi, jpeg_quality, placement)
            except PublicationTooLarge:
                continue
    raise ValueError('Page exceeds PMD stream capacity after all resolution retries')


def _temporary_output(destination):
    destination.parent.mkdir(parents=True, exist_ok=True)
    return tempfile.NamedTemporaryFile(prefix='.pmd-converter-', dir=destination.parent,
                                       delete=False)


def _commit_output(temporary, destination, overwrite):
    if overwrite:
        os.replace(temporary, destination)
    else:
        # Link a completed file atomically and retain the old CLI's no-clobber
        # default, including a destination created during conversion.
        os.link(temporary, destination)


def _write_result(destination, data, name, overwrite):
    temporary = _temporary_output(destination)
    try:
        with temporary:
            if destination.suffix.lower() == '.zip':
                with zipfile.ZipFile(temporary, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
                    archive.writestr(name + '.pmd', data)
            else:
                temporary.write(data)
        _commit_output(temporary.name, destination, overwrite)
    finally:
        Path(temporary.name).unlink(missing_ok=True)
    return destination


def convert_image(input_path: str | Path, output_path: str | Path,
                  dpi: int | None = None, quality: int = 92, *,
                  placement: str = 'margins', overwrite: bool = False) -> Path:
    """Convert locally, retaining the old positional API and Path return value.

    Images are oriented from EXIF, flattened onto white, and placed on a page
    sized at the requested DPI (150 DPI for automatic). PDF input is also
    accepted, as it was by the former CLI bridge; use convert_pdf for selection.
    """
    if Path(input_path).suffix.lower() == '.pdf':
        return convert_pdf(input_path, output_path, dpi, quality, placement=placement, overwrite=overwrite)
    _settings(dpi, quality, placement)
    source, destination = _paths(input_path, output_path)
    try:
        with Image.open(source) as raw:
            if raw.width * raw.height > MAX_IMAGE_PIXELS:
                raise ValueError('Image exceeds the 40 megapixel decode limit')
            oriented = ImageOps.exif_transpose(raw)
            try:
                with oriented.convert('RGBA') as rgba:
                    decoded = Image.new('RGB', rgba.size, 'white')
                    decoded.paste(rgba, mask=rgba.getchannel('A'))
            finally:
                if oriented is not raw:
                    oriented.close()
    except Image.DecompressionBombError as error:
        raise ValueError('Image exceeds the decode limit') from error
    try:
        base_dpi = 150 if dpi is None else dpi
        geometry = _geometry(decoded.width * 72 / base_dpi, decoded.height * 72 / base_dpi)
        width, height, _, _ = geometry

        def render(actual_dpi):
            pixels = (max(1, rounded(width / 20 * actual_dpi / 72)),
                      max(1, rounded(height / 20 * actual_dpi / 72)))
            image = Image.new('RGB', pixels, 'white')
            fit = min(pixels[0] / decoded.width, pixels[1] / decoded.height)
            fitted_size = (max(1, rounded(decoded.width * fit)), max(1, rounded(decoded.height * fit)))
            with decoded.resize(fitted_size, Image.Resampling.LANCZOS) as fitted:
                image.paste(fitted, ((pixels[0] - fitted.width) // 2, (pixels[1] - fitted.height) // 2))
            return image

        data = _encode(render, geometry, dpi, quality, placement)
        return _write_result(destination, data, source.stem, overwrite)
    finally:
        decoded.close()


def _page_numbers(pages, count):
    if pages is None:
        return list(range(1, count + 1))
    if isinstance(pages, str):
        numbers = []
        try:
            for part in pages.split(','):
                bounds = [int(value.strip()) for value in part.split('-')]
                if len(bounds) == 1:
                    numbers.extend(bounds)
                elif len(bounds) == 2 and 1 <= bounds[0] <= bounds[1] <= count:
                    numbers.extend(range(bounds[0], bounds[1] + 1))
                else:
                    raise ValueError
        except ValueError as error:
            raise ValueError('Pages must be a list such as 1,3-5 within the PDF page range') from error
    else:
        try:
            numbers = list(pages)
        except TypeError as error:
            raise ValueError('Pages must be a one-based sequence of integers') from error
    if not numbers or any(isinstance(n, bool) or not isinstance(n, int) or n < 1 or n > count for n in numbers):
        raise ValueError('PDF page number is out of range')
    return list(dict.fromkeys(numbers))


def convert_pdf(input_path: str | Path, output_path: str | Path,
                dpi: int | None = None, quality: int = 92, *, pages=None,
                password: str | None = None, placement: str = 'margins',
                include_annotations: bool = True, overwrite: bool = False) -> Path:
    """Render a PDF locally with PDFium and write a PMD, or one PMD/page in ZIP.

    ``pages`` accepts a one-based integer sequence or e.g. ``"1,3-5"``. More
    than one selected page requires a .zip destination. Pages are rendered
    sequentially with a roughly 2.18 megapixel raster budget per page.
    """
    import pypdfium2 as pdfium
    _settings(dpi, quality, placement)
    source, destination = _paths(input_path, output_path)
    try:
        document = pdfium.PdfDocument(str(source), password=password)
    except pdfium.PdfiumError as error:
        raise ValueError(f'Cannot open PDF (corrupt file or incorrect password): {error}') from error
    try:
        count = len(document)
        if not 0 < count <= MAX_PDF_PAGES:
            raise ValueError(f'PDF must contain 1–{MAX_PDF_PAGES} pages')
        selected = _page_numbers(pages, count)
        if len(selected) > 1 and destination.suffix.lower() != '.zip':
            raise ValueError('Multiple PDF pages require a .zip output, or select one page with --pages')
        document.init_forms()
        temporary = _temporary_output(destination)
        try:
            with temporary:
                archive = zipfile.ZipFile(temporary, 'w', compression=zipfile.ZIP_DEFLATED) if destination.suffix.lower() == '.zip' else None
                try:
                    for number in selected:
                        page = document[number - 1]
                        try:
                            geometry = _geometry(*page.get_size())

                            def render(actual_dpi):
                                bitmap = page.render(scale=actual_dpi / 72 * geometry[2],
                                                     fill_color=(255, 255, 255, 255),
                                                     draw_annots=include_annotations,
                                                     may_draw_forms=include_annotations,
                                                     limit_image_cache=True)
                                try:
                                    return bitmap.to_pil().convert('RGB')
                                finally:
                                    bitmap.close()

                            data = _encode(render, geometry, dpi, quality, placement, blank_templates=True)
                            if archive is None:
                                temporary.write(data)
                            else:
                                archive.writestr(f'{source.stem}-page-{number:03d}.pmd', data)
                        finally:
                            page.close()
                finally:
                    if archive is not None:
                        archive.close()
            _commit_output(temporary.name, destination, overwrite)
        finally:
            Path(temporary.name).unlink(missing_ok=True)
        return destination
    finally:
        document.close()
