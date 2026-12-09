import { parseArgs } from "node:util";
import { resolve, extname, basename, join } from "node:path";
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { buildZip } from "../../src/features/converter/zip.js";
import { banner, success, info, progress, safe } from "./ui.mjs";
export function parse(argv) {
  return parseArgs({
    args: argv,
    allowPositionals: true,
    strict: true,
    options: {
      output: { type: "string", short: "o" },
      "out-dir": { type: "string" },
      pages: { type: "string" },
      dpi: { type: "string" },
      quality: { type: "string" },
      preset: { type: "string" },
      placement: { type: "string" },
      "no-auto-fit": { type: "boolean" },
      "no-annotations": { type: "boolean" },
      "no-blank": { type: "boolean" },
      "no-color": { type: "boolean" },
      "no-open": { type: "boolean" },
      force: { type: "boolean" },
      json: { type: "boolean" },
      port: { type: "string" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
}
export function selectPages(spec, count) {
  if (!spec) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set();
  for (const part of spec.split(",")) {
    const match = /^(\d+)(?:-(\d+))?$/.exec(part.trim());
    if (!match) throw new Error("Pages must look like 1-3,5.");
    const start = Number(match[1]),
      end = Number(match[2] || match[1]);
    if (start < 1 || end < start || end > count)
      throw new Error(`Page selection is outside 1..${count}.`);
    for (let i = start; i <= end; i++) pages.add(i);
  }
  return [...pages].sort((a, b) => a - b);
}
export function settings(v) {
  return {
    dpiPreset: v.dpi ?? "auto",
    jpegQuality: Number(v.quality ?? 92) / 100,
    pagePreset: v.preset ?? "auto",
    placementMode: v.placement ?? "margins",
    autoFitOversized: !v["no-auto-fit"],
    includeAnnotations: !v["no-annotations"],
    useBlankTemplates: !v["no-blank"],
  };
}
async function save(file, bytes, force) {
  await mkdir(resolve(file, ".."), { recursive: true });
  await writeFile(file, bytes, { flag: force ? "w" : "wx" }).catch((error) => {
    if (error.code === "EEXIST")
      throw new Error(
        `${file} already exists. Choose another path or pass --force.`,
      );
    throw error;
  });
}
export async function convert(inputs, v = {}, password) {
  const core = await import("../../src/node.js");
  core.validateSettings(settings(v));
  if (!inputs.length)
    throw new Error("Choose at least one PDF or image input.");
  if (v.output && v["out-dir"])
    throw new Error("Use --output or --out-dir, not both.");
  const output = v.output && resolve(v.output),
    folder = resolve(v["out-dir"] || "pmd-output");
  if (output && ![".pmd", ".zip"].includes(extname(output).toLowerCase()))
    throw new Error("Output must end in .pmd or .zip.");
  const entries = [],
    used = new Set();
  const nameFor = (name) => {
    let result = name,
      n = 2;
    while (used.has(result.toLowerCase()))
      result = name.replace(/\.pmd$/, `-${n++}.pmd`);
    used.add(result.toLowerCase());
    return result;
  };
  if (!v.json) {
    banner();
    info(
      `Processing ${inputs.length} input${inputs.length > 1 ? "s" : ""} · files stay on this machine`,
    );
  }
  for (let index = 0; index < inputs.length; index++) {
    const input = resolve(inputs[index]);
    if (output === input)
      throw new Error("Output must be different from input.");
    const stem = basename(input, extname(input));
    if (extname(input).toLowerCase() === ".pdf") {
      let doc;
      try {
        doc = await core.openPdfNode(input, { password });
      } catch (error) {
        if (error.name === "PasswordException")
          throw new Error(
            "This PDF needs a password. Use the dashboard or PMD_PASSWORD environment variable.",
          );
        throw error;
      }
      try {
        const pages = selectPages(v.pages, doc.pageCount);
        if (
          output &&
          extname(output).toLowerCase() === ".pmd" &&
          (pages.length > 1 || inputs.length > 1)
        )
          throw new Error(
            "Multiple pages need --output pages.zip or --out-dir pages.",
          );
        for (let i = 0; i < pages.length; i++) {
          const number = pages[i];
          const result = await doc.convertPage(number, settings(v), (stage) => {
            if (!v.json)
              progress(
                `${safe(stem)} · page ${number} · ${stage}`,
                i,
                pages.length,
              );
          });
          entries.push({
            filename: nameFor(
              `${stem}${doc.pageCount > 1 ? `-page-${String(number).padStart(String(doc.pageCount).length, "0")}` : ""}.pmd`,
            ),
            bytes: result.bytes,
          });
          if (!v.json) progress(`Page ${number} packaged`, i + 1, pages.length);
        }
      } finally {
        await doc.close();
      }
    } else {
      if (v.pages) throw new Error("--pages applies to PDFs only.");
      const result = await core.convertImageNode(
        input,
        settings(v),
        (stage) => {
          if (!v.json)
            progress(`${safe(stem)} · ${stage}`, index, inputs.length);
        },
      );
      entries.push({ filename: nameFor(`${stem}.pmd`), bytes: result.bytes });
      if (!v.json) progress(`${safe(stem)} packaged`, index + 1, inputs.length);
    }
  }
  const written = [];
  if (output) {
    if (extname(output).toLowerCase() === ".pmd" && entries.length !== 1)
      throw new Error("Multiple results require a ZIP output.");
    const bytes =
      extname(output).toLowerCase() === ".zip"
        ? new Uint8Array(await buildZip(entries).arrayBuffer())
        : entries[0].bytes;
    await save(output, bytes, v.force);
    written.push({ path: output, bytes: bytes.length });
  } else {
    for (const entry of entries)
      await access(join(folder, entry.filename)).then(
        () => {
          if (!v.force)
            throw new Error(
              `Output exists: ${entry.filename}. Pass --force to replace.`,
            );
        },
        (error) => {
          if (error.code !== "ENOENT") throw error;
        },
      );
    for (const entry of entries) {
      const file = join(folder, entry.filename);
      await save(file, entry.bytes, v.force);
      written.push({ path: file, bytes: entry.bytes.length });
    }
  }
  const result = { ok: true, pages: entries.length, outputs: written };
  if (v.json) console.log(JSON.stringify(result));
  else {
    console.log();
    for (const f of written)
      success(`Saved ${f.path} (${(f.bytes / 1024).toFixed(1)} KB)`);
    info("Done. Open your PMD files in Adobe PageMaker 7.");
    console.log();
  }
  return result;
}
export async function templates(slug, v = {}) {
  const core = await import("../../src/node.js");
  if (slug) {
    const output = resolve(v.output || `${slug}.pmd`);
    if (extname(output).toLowerCase() !== ".pmd")
      throw new Error("Template output must end in .pmd.");
    await save(output, await core.getBlankTemplate(slug), v.force);
    if (v.json) console.log(JSON.stringify({ ok: true, path: output }));
    else success(`Blank template saved: ${output}`);
  } else if (v.json) console.log(JSON.stringify(core.listTemplates()));
  else {
    banner();
    info("22 native PageMaker 7 blank presets\n");
    for (const t of core.listTemplates())
      console.log(
        `  ${t.slug.padEnd(28)} ${t.widthMm.toFixed(1).padStart(5)} × ${t.heightMm.toFixed(1)} mm`,
      );
    console.log(
      "\n  Save one: pmd-converter templates a4-portrait -o blank.pmd\n",
    );
  }
}
export async function doctor({ json = false } = {}) {
  const checks = [];
  const check = async (name, run) => {
    try {
      await run();
      checks.push({ name, ok: true });
    } catch (e) {
      checks.push({ name, ok: false, error: e.message });
    }
  };
  await check("Node.js 24.22.3 or newer", async () => {
    const [a, b, c] = process.versions.node.split(".").map(Number);
    if (a < 24 || (a === 24 && (b < 22 || (b === 22 && c < 3))))
      throw new Error(`Found ${process.versions.node}`);
  });
  await check("Native image decoder", async () => {
    const { default: sharp } = await import("sharp");
    await sharp({
      create: { width: 1, height: 1, channels: 3, background: "#fff" },
    })
      .png()
      .toBuffer();
  });
  await check("Native canvas and PDF engine", async () => {
    const c = await import("@napi-rs/canvas");
    c.createCanvas(1, 1);
    await import("pdfjs-dist/legacy/build/pdf.mjs");
  });
  await check("Bundled templates and writer", async () => {
    const c = await import("../../src/node.js");
    for (const t of c.listTemplates()) await c.getBlankTemplate(t.slug);
  });
  await check("Offline Design Studio bundle", async () => {
    await readFile(
      new URL("../../public/app/studio/index.html", import.meta.url),
    );
  });
  await check("Local web application", async () => {
    await readFile(new URL("../../public/tool/index.html", import.meta.url));
  });
  const result = { ok: checks.every((x) => x.ok), checks };
  if (json) console.log(JSON.stringify(result));
  else {
    banner();
    for (const c of checks)
      c.ok ? success(c.name) : info(`${c.name}: ${c.error}`);
    console.log();
    info(
      result.ok
        ? "Installation verified. Run pmd-converter to open your toolbox."
        : "Run npm ci --foreground-scripts, then try doctor again.",
    );
    console.log();
  }
  return result;
}
