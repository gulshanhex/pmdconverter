import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { TEMPLATE_DEFINITIONS } from "./features/converter/template-slugs.js";
import { blankPublication, openTemplate } from "./lib/pmd/cfb.js";
import { convertSinglePage } from "./features/converter/export-page.js";
import { convertImagePage } from "./features/image-converter/export-image.js";

const assets = new URL("../public/assets/templates/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("integrity.json", assets)));
const sizes = JSON.parse(await readFile(new URL("blank-sizes.json", assets)));

async function templateBytes(name) {
  if (!Object.hasOwn(manifest, name))
    throw new Error("Unknown template asset.");
  const bytes = new Uint8Array(await readFile(new URL(name, assets)));
  const expected = manifest[name];
  if (
    bytes.length !== expected.bytes ||
    createHash("sha256").update(bytes).digest("hex") !== expected.sha256
  ) {
    throw new Error(
      `Template checksum failed: ${name}. Reinstall the package.`,
    );
  }
  return bytes;
}

export function listTemplates() {
  return TEMPLATE_DEFINITIONS.map((item) => {
    const [width, height] = Object.keys(sizes)
      .find((key) => sizes[key] === item.file)
      .split(",")
      .map(Number);
    return {
      ...item,
      width,
      height,
      widthMm: (width / 1440) * 25.4,
      heightMm: (height / 1440) * 25.4,
    };
  });
}

export async function getBlankTemplate(slug) {
  const template = listTemplates().find((item) => item.slug === slug);
  if (!template)
    throw new Error(
      `Unknown template: ${slug}. Run "pmd-converter templates".`,
    );
  return blankPublication(await templateBytes(template.file));
}

export function validateSettings(options = {}) {
  if (
    options.dpiPreset !== undefined &&
    options.dpiPreset !== "auto" &&
    (!Number.isFinite(Number(options.dpiPreset)) ||
      Number(options.dpiPreset) < 24 ||
      Number(options.dpiPreset) > 300)
  ) {
    throw new Error("DPI must be auto or a number from 24 to 300.");
  }
  if (
    options.jpegQuality !== undefined &&
    (!Number.isFinite(options.jpegQuality) ||
      options.jpegQuality < 0.01 ||
      options.jpegQuality > 1)
  ) {
    throw new Error("Quality must be between 1 and 100.");
  }
  if (
    options.placementMode &&
    !["margins", "uniform", "full", "template"].includes(options.placementMode)
  )
    throw new Error("Unknown placement mode.");
  if (
    options.presetTwips !== undefined &&
    (!Array.isArray(options.presetTwips) ||
      options.presetTwips.length !== 2 ||
      !options.presetTwips.every((n) => Number.isInteger(n) && n > 0))
  )
    throw new Error(
      "Exact dimensions must be two positive integer twip values.",
    );
  if (
    !options.presetTwips &&
    options.pagePreset &&
    options.pagePreset !== "auto" &&
    !listTemplates().some((item) => item.slug === options.pagePreset)
  )
    throw new Error("Unknown page preset.");
  return {
    placementMode: "margins",
    dpiPreset: "auto",
    jpegQuality: 0.92,
    useBlankTemplates: true,
    autoFitOversized: true,
    includeAnnotations: true,
    pagePreset: "auto",
    ...options,
  };
}

async function runtime() {
  const canvas = await import("@napi-rs/canvas");
  return {
    createCanvas: () => canvas.createCanvas(1, 1),
    templateBytes,
    blankSizes: async () => sizes,
    async decodeImageSource(input) {
      const { default: sharp } = await import("sharp");
      // Decode and orient first: metadata() otherwise reports the unrotated dimensions.
      const png = await sharp(input)
        .rotate()
        .flatten({ background: "#fff" })
        .png()
        .toBuffer();
      const image = await canvas.loadImage(png);
      return {
        width: image.width,
        height: image.height,
        draw: (ctx, ...args) => ctx.drawImage(image, ...args),
        close() {},
      };
    },
  };
}

export async function convertImageNode(
  input,
  options = {},
  onStage = () => {},
) {
  return convertImagePage(
    input,
    validateSettings(options),
    onStage,
    await runtime(),
  );
}

export async function openPdfNode(input, { password } = {}) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const require = createRequire(import.meta.url);
  const root = new URL(
    "./",
    pathToFileURL(require.resolve("pdfjs-dist/package.json")),
  );
  // PDF.js validates resource directories with a literal trailing "/" even
  // when its Node factory reads native Windows paths. Windows fs accepts this
  // separator while fileURLToPath normally produces a trailing backslash.
  const resourceDirectory = name =>
    fileURLToPath(new URL(name, root)).replace(/[\\/]$/, "/");
  const task = pdfjs.getDocument({
    data: new Uint8Array(
      typeof input === "string" ? await readFile(input) : input,
    ),
    password,
    cMapUrl: resourceDirectory("cmaps/"),
    cMapPacked: true,
    standardFontDataUrl: resourceDirectory("standard_fonts/"),
    wasmUrl: resourceDirectory("wasm/"),
    isEvalSupported: false,
    useWorkerFetch: false,
    verbosity: 0,
  });
  try {
    const pdf = await task.promise;
    const env = await runtime();
    return {
      pageCount: pdf.numPages,
      async convertPage(number, options = {}, onStage = () => {}) {
        if (!Number.isInteger(number) || number < 1 || number > pdf.numPages)
          throw new RangeError("Page number is out of range.");
        const page = await pdf.getPage(number);
        try {
          return await convertSinglePage(
            pdfjs,
            { page, pointSize: page.getViewport({ scale: 1 }) },
            validateSettings(options),
            onStage,
            env,
          );
        } finally {
          page.cleanup();
        }
      },
      close: () => task.destroy(),
    };
  } catch (error) {
    await task.destroy();
    throw error;
  }
}

export async function inspectPmd(input) {
  const raw = new Uint8Array(
    typeof input === "string" ? await readFile(input) : input,
  );
  const signature = Buffer.from(raw.subarray(0, 8)).toString("hex");
  if (signature !== "d0cf11e0a1b11ae1")
    throw new Error("This file is not an OLE2/CFB PMD publication.");
  const { payload } = openTemplate(raw);
  const view = new DataView(
    payload.buffer,
    payload.byteOffset,
    payload.byteLength,
  );
  const table = view.getUint32(48, true),
    setup = view.getUint32(table + 4, true);
  const bounds = Array.from({ length: 4 }, (_, i) =>
    view.getInt16(setup + 62 + i * 2, true),
  );
  const width = bounds[2] - bounds[0],
    height = bounds[3] - bounds[1];
  return {
    bytes: raw.length,
    width,
    height,
    widthMm: (width / 1440) * 25.4,
    heightMm: (height / 1440) * 25.4,
    orientation: width > height ? "Landscape" : "Portrait",
    note: "Container and geometry check; open in PageMaker 7 to verify native compatibility.",
  };
}
