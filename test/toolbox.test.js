import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { convertImageNode, inspectPmd, openPdfNode } from "../src/node.js";
import { startWeb } from "../cli/lib/server.mjs";
const cli = fileURLToPath(new URL("../cli/pmd-converter.mjs", import.meta.url));
const pdf = () => {
  const text = "BT /F1 14 Tf 20 90 Td (PDF resource test) Tj ET";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 180 180] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((o, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 6\n0000000000 65535 f \n${offsets.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(out));
};
test("CLI orients EXIF photos before choosing physical geometry", async () => {
  const source = await sharp({
    create: { width: 120, height: 80, channels: 3, background: "#126bc9" },
  })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();
  const result = await convertImageNode(source);
  const inspected = await inspectPmd(result.bytes);
  assert.ok(inspected.height > inspected.width);
  assert.equal(result.pixelsWide, 160);
  assert.equal(result.pixelsHigh, 240);
});
test("Node PDF conversion loads local standard fonts and renders without a browser or server", async () => {
  const doc = await openPdfNode(pdf());
  try {
    assert.equal(doc.pageCount, 1);
    const r = await doc.convertPage(1);
    assert.equal(r.blank, false);
    const p = await inspectPmd(r.bytes);
    assert.equal(p.width, 3600);
    assert.equal(p.height, 3600);
    await assert.rejects(doc.convertPage(2), RangeError);
  } finally {
    await doc.close();
  }
});
test("CLI validates flags, supports options before input, and protects existing outputs", async () => {
  const dir = await mkdtemp(join(tmpdir(), "pmd-cli-"));
  try {
    const input = join(dir, "input.png"),
      output = join(dir, "result.pmd");
    await sharp({
      create: { width: 32, height: 32, channels: 3, background: "#fff" },
    })
      .png()
      .toFile(input);
    const invalid = spawnSync(
      process.execPath,
      [cli, "convert", input, "-o", output, "--dpi", "wat", "--json"],
      { encoding: "utf8" },
    );
    assert.equal(invalid.status, 1);
    assert.equal(JSON.parse(invalid.stdout).ok, false);
    const good = spawnSync(
      process.execPath,
      [cli, "--output", output, input, "--json"],
      { encoding: "utf8" },
    );
    assert.equal(good.status, 0, good.stderr);
    assert.equal(JSON.parse(good.stdout).ok, true);
    const original = await readFile(output);
    const again = spawnSync(
      process.execPath,
      [cli, input, "-o", output, "--json"],
      { encoding: "utf8" },
    );
    assert.equal(again.status, 1);
    assert.deepEqual(await readFile(output), original);
    const batch = spawnSync(
      process.execPath,
      [cli, "convert", input, input, "-o", join(dir, "pages.zip"), "--json"],
      { encoding: "utf8" },
    );
    assert.equal(batch.status, 0, batch.stderr);
    assert.equal(JSON.parse(batch.stdout).pages, 2);
    assert.equal(
      (await readFile(join(dir, "pages.zip"))).readUInt32LE(0),
      0x04034b50,
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("local server serves the installed app marker, rejects writes and private paths", async () => {
  const { server, url } = await startWeb({ port: 0 });
  try {
    const response = await fetch(url);
    assert.ok(response.ok);
    assert.match(await response.text(), /pmd-runtime.*installed/);
    // The browser workspace ships compressed artwork; strict content type
    // avoids incorrect binary metadata and keeps nosniff enabled.
    const files = await readdir(fileURLToPath(new URL("../public/app/media/", import.meta.url)), { recursive: true });
    const webp = files.find(file => file.endsWith(".webp"));
    if (webp) {
      const asset = await fetch(url + "media/" + webp.replaceAll("\\", "/"));
      assert.equal(asset.status, 200);
      assert.equal(asset.headers.get("content-type"), "image/webp");
      assert.equal(asset.headers.get("x-content-type-options"), "nosniff");
    }
    assert.equal((await fetch(url + "package.json")).status, 404);
    assert.equal(
      (await fetch(url, { method: "POST", body: "test" })).status,
      405,
    );
    assert.equal((await fetch(url + "src/..%2f..%2fpackage.json")).status, 404);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
