import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const cli = fileURLToPath(new URL('../cli/pmd-converter.mjs', import.meta.url));
function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = ''; let stderr = '';
    child.stdout.on('data', chunk => { stdout += chunk; });
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', code => resolve({ code, stdout, stderr }));
  });
}

test('CLI exposes help and version without starting the TUI', async () => {
  const help = await run(['--help']);
  assert.equal(help.code, 0);
  assert.match(help.stdout, /Interactive mode/);
  const version = await run(['--version']);
  assert.equal(version.code, 0);
  assert.match(version.stdout.trim(), /^\d+\.\d+\.\d+$/);
});

test('Word command serves the bundled local DOC/DOCX tool', { timeout: 15000 }, async (t) => {
  const child = spawn(process.execPath, [cli, 'word', '--no-open', '--port', '0'], { stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill('SIGTERM'));
  const url = await new Promise((resolve, reject) => {
    let output = '';
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/http:\/\/127\.0\.0\.1:\d+\/word-doc-and-docx-to-pagemaker-7-pmd-converter\//);
      if (match) resolve(match[0]);
    });
    child.on('error', reject);
    child.on('exit', code => { if (code) reject(new Error(`Word launcher exited ${code}`)); });
  });
  const response = await fetch(url);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Word to PMD Converter/i);
  assert.match(html, /pmd-runtime[^>]+installed/);
});

test('Studio launcher resolves to the real installed editor, including the former launcher URL', { timeout: 15000 }, async (t) => {
  const child = spawn(process.execPath, [cli, 'studio', '--no-open', '--port', '0'], { stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill('SIGTERM'));
  const url = await new Promise((resolve, reject) => {
    let output = '';
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/http:\/\/127\.0\.0\.1:\d+\/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser\//);
      if (match) resolve(match[0]);
    });
    child.on('error', reject);
    child.on('exit', code => { if (code) reject(new Error(`Studio launcher exited ${code}`)); });
  });
  const r = await fetch(url);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /id="studio-create"/);
  const old = await fetch(new URL('/pmd-design-studio/', url), { redirect: 'manual' });
  assert.equal(old.status, 302);
  assert.equal(new URL(old.headers.get('location'), url).href, url);
});
