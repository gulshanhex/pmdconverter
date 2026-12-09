"""Optional Playwright regression for the real repository-root /web/ entry.

pip install playwright && playwright install chromium
python test/browser/standalone-smoke.py
CHROMIUM_EXECUTABLE and PMD_SMOKE_DIR may override the browser/report paths.
"""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
import json
import os
import struct
import tempfile
import zlib

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
WORK = Path(os.environ.get('PMD_SMOKE_DIR') or tempfile.mkdtemp(prefix='pmd-web-'))
WORK.mkdir(parents=True, exist_ok=True)


def image_bytes():
    def chunk(kind, data):
        return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data))
    pixels = b''.join(b'\0' + bytes((20, 110, 200)) * 120 for _ in range(80))
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('!2I5B', 120, 80, 8, 2, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(pixels)) + chunk(b'IEND', b''))


def pdf_bytes():
    content = '0.1 0.4 0.8 rg 20 20 80 80 re f'
    objects = ['<< /Type /Catalog /Pages 2 0 R >>',
               '<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
               '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 180 180] /Resources << >> /Contents 4 0 R >>',
               f'<< /Length {len(content)} >>\nstream\n{content}\nendstream']
    result, offsets = '%PDF-1.4\n', []
    for i, value in enumerate(objects, 1):
        offsets.append(len(result))
        result += f'{i} 0 obj\n{value}\nendobj\n'
    xref = len(result)
    result += 'xref\n0 5\n0000000000 65535 f \n'
    result += ''.join(f'{offset:010d} 00000 n \n' for offset in offsets)
    result += f'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'
    return result.encode()


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=ROOT))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
report = {'entry': '/web/', 'downloads': []}
try:
    with sync_playwright() as playwright:
        options = {'headless': True}
        if os.environ.get('CHROMIUM_EXECUTABLE'):
            options['executable_path'] = os.environ['CHROMIUM_EXECUTABLE']
        browser = playwright.chromium.launch(**options)
        context = browser.new_context(accept_downloads=True)
        context.add_init_script("Object.defineProperty(navigator,'onLine',{get:()=>false})")
        page = context.new_page()
        errors, writes, failed = [], [], []
        context.on('page', lambda item: item.on('pageerror', lambda error: errors.append(str(error))))
        page.on('pageerror', lambda error: errors.append(str(error)))
        context.on('request', lambda req: writes.append(req.url) if req.method != 'GET' else None)
        context.on('response', lambda res: failed.append(res.url) if res.status >= 400 else None)
        page.goto(base + '/web/')
        for name, mime, data in (('sample.pdf', 'application/pdf', pdf_bytes()),
                                 ('sample.png', 'image/png', image_bytes())):
            page.locator('#file').set_input_files({'name': name, 'mimeType': mime, 'buffer': data})
            if name.endswith('.pdf'):
                assert page.locator('#convert').is_disabled()
                expect(page.locator('#status')).to_contain_text('page(s) ready.', timeout=60000)
            else:
                expect(page.locator('#status')).to_contain_text('ready.')
            page.locator('#convert').click()
            expect(page.locator('#download')).to_be_visible(timeout=60000)
            with page.expect_download() as event:
                page.locator('#download').click()
            target = WORK / event.value.suggested_filename
            event.value.save_as(target)
            raw = target.read_bytes()
            assert raw[:8] == bytes.fromhex('d0cf11e0a1b11ae1')
            report['downloads'].append({'input': name, 'bytes': len(raw), 'cfb': True})
        page.locator('#file').set_input_files({'name': 'broken.pdf', 'mimeType': 'application/pdf', 'buffer': b'%PDF-broken'})
        expect(page.locator('#status')).to_contain_text('Could not open PDF:', timeout=60000)
        assert page.locator('#convert').is_disabled()
        expect(page.locator('#download')).to_be_hidden()
        page.locator('#file').set_input_files({'name': 'MIMELESS.PDF', 'mimeType': 'application/octet-stream', 'buffer': pdf_bytes()})
        expect(page.locator('#status')).to_contain_text('page(s) ready.', timeout=60000)
        page.locator('#page').fill('999')
        page.locator('#convert').click()
        expect(page.locator('#status')).to_contain_text('out of range')
        expect(page.locator('#download')).to_be_hidden()
        page.locator('#page').fill('1')
        page.locator('#convert').click()
        expect(page.locator('#download')).to_be_visible(timeout=60000)
        report['corrupt_input_and_page_recovery'] = True
        race = context.new_page()
        held = []
        race.route('**/public/assets/pdfjs/pdf.mjs', lambda route: held.append(route))
        race.goto(base + '/web/')
        race.locator('#file').set_input_files({'name': 'abandoned.pdf', 'mimeType': 'application/pdf', 'buffer': pdf_bytes()})
        expect(race.locator('#status')).to_have_text('Reading PDF…')
        assert race.locator('#convert').is_disabled()
        race.locator('#file').set_input_files({'name': 'latest.png', 'mimeType': 'image/png', 'buffer': image_bytes()})
        expect(race.locator('#status')).to_have_text('latest.png ready.')
        for route in held:
            route.continue_()
        race.wait_for_load_state('networkidle')
        expect(race.locator('#status')).to_have_text('latest.png ready.')
        race.locator('#convert').click()
        expect(race.locator('#download')).to_be_visible(timeout=60000)
        assert race.locator('#download').get_attribute('download') == 'latest.pmd'
        report['stale_pdf_discarded'] = True
        report['offline_without_document_uploads'] = not writes
        report.update(page_errors=errors, non_get_requests=writes, http_errors=failed)
        assert not errors and not writes and not failed
        browser.close()
finally:
    server.shutdown()
    server.server_close()
    (WORK / 'report.json').write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))
