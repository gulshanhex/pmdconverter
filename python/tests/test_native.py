"""Run with: python -m unittest discover -s python/tests -v"""
import io
import os
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

from PIL import Image
import pypdfium2 as pdfium

from pmd_converter import convert_image, convert_pdf, converter_command
from pmd_converter._writer import encode_tiff, open_template, read
from pmd_converter.native import _geometry, _page_numbers, asset


def publication_parts(path_or_bytes):
    """Read the native payload and embedded preview descriptors."""
    raw = Path(path_or_bytes).read_bytes() if isinstance(path_or_bytes, Path) else path_or_bytes
    payload = open_template(raw)[2]
    table = read(payload, 48)
    setup = read(payload, table + 4)
    bounds = struct.unpack_from('<4h', payload, setup + 62)
    parts = []
    for index in (21, 22):
        count = read(payload, table + index * 16 + 2, 'H')
        descriptors = read(payload, table + index * 16 + 4)
        result = bytearray()
        for i in range(count):
            size = read(payload, descriptors + i * 10 + 2, 'H')
            pos = read(payload, descriptors + i * 10 + 4)
            result.extend(payload[pos:pos + size])
        parts.append(bytes(result))
    return bounds, parts


class NativeConversionTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.image = self.root / 'colours.png'
        with Image.new('RGB', (360, 240), 'white') as image:
            image.paste('red', (0, 0, 180, 240))
            image.paste('blue', (180, 0, 360, 240))
            image.save(self.image)
        self.pdf = self.root / 'two-pages.pdf'
        with Image.open(self.image) as first, Image.new('RGB', (240, 360), 'green') as second:
            first.save(self.pdf, 'PDF', save_all=True, append_images=[second], resolution=72)

    def tearDown(self):
        self.temp.cleanup()

    def test_no_node_or_subprocess_and_legacy_api(self):
        target = self.root / 'image.pmd'
        with patch.dict(os.environ, {'PATH': str(self.root / 'empty')}), patch('subprocess.run', side_effect=AssertionError('subprocess forbidden')):
            self.assertIsNotNone(converter_command())
            self.assertEqual(convert_image(self.image, target, 150, 92), target)
        bounds, (tiff, jpeg) = publication_parts(target)
        self.assertEqual(bounds, (0, -1152, 3456, 1152))
        with Image.open(io.BytesIO(tiff)) as image:
            self.assertEqual(image.size, (360, 240))
            self.assertEqual(image.getpixel((20, 120)), (255, 0, 0))
            self.assertEqual(image.getpixel((300, 120)), (0, 0, 255))
            self.assertEqual(tuple(image.info['dpi']), (150, 150))
        with Image.open(io.BytesIO(jpeg)) as image:
            self.assertEqual(image.size, (360, 240))
            self.assertGreater(image.getpixel((20, 120))[0], 245)

    def test_alpha_and_exif_orientation(self):
        alpha = self.root / 'alpha.png'
        with Image.new('RGBA', (100, 50), (255, 0, 0, 0)) as image:
            image.save(alpha)
        target = convert_image(alpha, self.root / 'alpha.pmd', 150)
        _, (tiff, _) = publication_parts(target)
        with Image.open(io.BytesIO(tiff)) as image:
            self.assertEqual(image.getpixel((25, 25)), (255, 255, 255))
        rotated = self.root / 'rotated.jpg'
        with Image.new('RGB', (100, 50), 'red') as image:
            exif = image.getexif()
            exif[274] = 6
            image.save(rotated, exif=exif)
        target = convert_image(rotated, self.root / 'rotated.pmd', 150)
        bounds, _ = publication_parts(target)
        self.assertEqual((bounds[2], bounds[3] - bounds[1]), (480, 960))

    def test_pdf_zip_render_and_page_selection(self):
        destination = self.root / 'pdf.zip'
        with patch('subprocess.run', side_effect=AssertionError('subprocess forbidden')):
            self.assertEqual(convert_pdf(self.pdf, destination, 72), destination)
        with zipfile.ZipFile(destination) as archive:
            self.assertEqual(archive.namelist(), ['two-pages-page-001.pmd', 'two-pages-page-002.pmd'])
            bounds, (tiff, _) = publication_parts(archive.read(archive.namelist()[0]))
            self.assertEqual((bounds[2], bounds[3] - bounds[1]), (7200, 4800))
            with Image.open(io.BytesIO(tiff)) as image:
                self.assertGreater(image.getpixel((20, 100))[0], 230)
            second_bounds, _ = publication_parts(archive.read(archive.namelist()[1]))
            self.assertEqual((second_bounds[2], second_bounds[3] - second_bounds[1]), (4800, 7200))
        one = convert_pdf(self.pdf, self.root / 'one.pmd', pages='2')
        self.assertEqual(publication_parts(one)[0], (0, -3600, 4800, 3600))
        self.assertEqual(convert_image(self.pdf, self.root / 'legacy.pdf.zip', 72).suffix, '.zip')

    def test_blank_pdf_uses_bundled_native_template(self):
        blank = self.root / 'blank.pdf'
        document = pdfium.PdfDocument.new()
        page = document.new_page(612, 792)
        page.close()
        document.save(str(blank))
        document.close()
        result = convert_pdf(blank, self.root / 'blank.pmd', 72)
        self.assertEqual(result.stat().st_size, 28160)
        raw = result.read_bytes()
        self.assertEqual(raw[:8], bytes.fromhex('d0cf11e0a1b11ae1'))
        self.assertEqual(len(open_template(raw)[2]), 26624)

    def test_near_white_pdf_content_is_preserved(self):
        source = self.root / 'pale.pdf'
        with Image.new('RGB', (612, 792), (250, 250, 250)) as image:
            image.save(source, 'PDF', resolution=72)
        result = convert_pdf(source, self.root / 'pale.pmd', dpi=72)
        self.assertGreater(result.stat().st_size, 28160)
        _, (tiff, _) = publication_parts(result)
        with Image.open(io.BytesIO(tiff)) as image:
            self.assertEqual(image.getpixel((300, 300)), (250, 250, 250))

    def test_validation_and_atomic_failure(self):
        destination = self.root / 'keep.pmd'
        destination.write_bytes(b'previous output')
        for kwargs in ({'dpi': 0}, {'dpi': float('nan')}, {'quality': 101}, {'quality': .92}, {'placement': 'unknown'}):
            with self.assertRaises(ValueError):
                convert_image(self.image, destination, **kwargs)
        for pages in ('0', '2-1', '1-100000000', '3', '', [True]):
            with self.assertRaises(ValueError):
                convert_pdf(self.pdf, destination, pages=pages)
        with self.assertRaises(ValueError):
            convert_pdf(self.pdf, destination)
        corrupt = self.root / 'corrupt.pdf'
        corrupt.write_bytes(b'%PDF-corrupt')
        with self.assertRaises(ValueError):
            convert_pdf(corrupt, destination)
        self.assertEqual(destination.read_bytes(), b'previous output')
        self.assertFalse(list(self.root.glob('.pmd-converter-*')))
        with self.assertRaises(FileExistsError):
            convert_image(self.image, destination)
        self.assertEqual(destination.read_bytes(), b'previous output')
        convert_image(self.image, destination, overwrite=True)
        self.assertEqual(destination.read_bytes()[:8], bytes.fromhex('d0cf11e0a1b11ae1'))
        with self.assertRaises(ValueError):
            convert_image(self.image, self.image)
        self.assertEqual(_page_numbers('2,1-2', 2), [2, 1])

    def test_pixel_limit_checked_before_decode(self):
        with patch.object(Image, 'open') as opened:
            opened.return_value.__enter__.return_value.width = 10000
            opened.return_value.__enter__.return_value.height = 10000
            with self.assertRaisesRegex(ValueError, '40 megapixel'):
                convert_image(self.image, self.root / 'large.pmd')

    def test_tiff_multiple_strips_and_small_page(self):
        with Image.new('RGB', (300, 240), (20, 80, 140)) as source:
            tiff = encode_tiff(source, 96)
            with Image.open(io.BytesIO(tiff)) as restored:
                self.assertEqual(restored.tobytes(), source.tobytes())
        with Image.new('RGB', (1, 1), 'red') as source:
            source.save(self.root / 'tiny.png')
        result = convert_image(self.root / 'tiny.png', self.root / 'tiny.pmd')
        bounds, _ = publication_parts(result)
        self.assertEqual((bounds[2], bounds[3] - bounds[1]), (10, 10))
        width, height, fit, _ = _geometry(100000, 200000)
        self.assertTrue(width <= 32767 and height <= 65534 and fit < 1)

    def test_cli_without_node(self):
        env = dict(os.environ, PATH=str(self.root / 'empty'))
        result = subprocess.run([sys.executable, '-m', 'pmd_converter', str(self.image), '--output', str(self.root / 'cli.pmd')],
                                env=env, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        result = subprocess.run([sys.executable, '-m', 'pmd_converter', str(self.pdf), '--output', str(self.root / 'cli.zip'), '--pages', '1-2'],
                                env=env, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        with zipfile.ZipFile(self.root / 'cli.zip') as archive:
            self.assertEqual(len(archive.namelist()), 2)

    @unittest.skipUnless(shutil.which('node') and
                         (Path(__file__).resolve().parents[2] / 'src/lib/pmd/image-publication.js').exists(),
                         'Optional JS writer reference requires Node and engine checkout')
    def test_writer_matches_js_reference(self):
        script = Path(__file__).with_name('compare_writer.mjs')
        for mode in ('margins', 'uniform', 'full', 'template'):
            target = convert_image(self.image, self.root / (mode + '.pmd'), 150, placement=mode)
            result = subprocess.run([shutil.which('node'), str(script), str(target), mode],
                                    capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == '__main__':
    unittest.main()
