import { openPdf, convertImageToPmd, buildZip } from "/src/converter.js";
import { TEMPLATE_DEFINITIONS } from "/src/features/converter/template-slugs.js";
import { templateBytes } from "/src/features/converter/template-assets.js";
import { blankPublication } from "/src/lib/pmd/cfb.js";
const $ = (id) => document.getElementById(id);
let tool = "pdf",
  urls = [];
const revoke = () => {
  urls.forEach(URL.revokeObjectURL);
  urls = [];
  $("results").replaceChildren();
};
function download(bytes, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([bytes]));
  urls.push(a.href);
  a.download = name;
  a.textContent = `↓ Download ${name}`;
  $("results").append(a);
  return a;
}
function pages(text, count) {
  if (!text.trim()) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set();
  for (const part of text.split(",")) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part.trim());
    if (!m) throw Error("Use pages like 1-3,5.");
    const a = +m[1],
      b = +(m[2] || m[1]);
    if (a < 1 || b < a || b > count)
      throw Error(`Choose pages from 1 to ${count}.`);
    for (let i = a; i <= b; i++) set.add(i);
  }
  return [...set].sort((a, b) => a - b);
}
document.querySelectorAll("[data-tool]").forEach((button) =>
  button.addEventListener("click", () => {
    tool = button.dataset.tool;
    document
      .querySelectorAll("[data-tool]")
      .forEach((b) => b.classList.toggle("active", b === button));
    $("converter").hidden = tool === "templates";
    $("templates").hidden = tool !== "templates";
    $("tool-title").textContent =
      tool === "pdf" ? "PDF to PMD" : "Image to PMD";
    $("page-label").hidden = tool !== "pdf";
    $("files").accept = tool === "pdf" ? "application/pdf,.pdf" : "image/*";
    $("files").value = "";
    $("selection").textContent = "No files selected";
    $("convert").disabled = true;
    revoke();
  }),
);
$("theme").onclick = () => document.body.classList.toggle("dark");
$("files").onchange = () => {
  $("selection").textContent =
    Array.from($("files").files)
      .map((f) => f.name)
      .join(", ") || "No files selected";
  $("convert").disabled = !$("files").files.length;
};
const drop = document.querySelector(".drop");
drop.ondragover = (e) => e.preventDefault();
drop.ondrop = (e) => {
  e.preventDefault();
  $("files").files = e.dataTransfer.files;
  $("files").onchange();
};
$("convert").onclick = async () => {
  revoke();
  $("convert").disabled = true;
  const files = Array.from($("files").files),
    entries = [],
    used = new Set();
  const nameFor = (name) => {
    let v = name,
      n = 2;
    while (used.has(v.toLowerCase())) v = name.replace(/\.pmd$/, `-${n++}.pmd`);
    used.add(v.toLowerCase());
    return v;
  };
  const opts = {
    dpiPreset: $("dpi").value,
    placementMode: $("placement").value,
    jpegQuality: Number($("quality").value) / 100,
  };
  try {
    if (
      !Number.isFinite(opts.jpegQuality) ||
      opts.jpegQuality < 0.01 ||
      opts.jpegQuality > 1
    )
      throw Error("Quality must be 1–100.");
    for (const file of files) {
      const stem = file.name.replace(/\.[^.]+$/, "");
      if (tool === "pdf") {
        let pdf;
        try {
          pdf = await openPdf(file);
        } catch (e) {
          if (e.name !== "PasswordException") throw e;
          const password = prompt(`Password for ${file.name}`);
          if (password === null) throw Error("Cancelled.");
          pdf = await openPdf(file, { password });
        }
        try {
          for (const number of pages($("pages").value, pdf.pageCount)) {
            const r = await pdf.convertPage(
              number,
              opts,
              (s) => ($("status").textContent = s),
            );
            entries.push({
              filename: nameFor(
                `${stem}${pdf.pageCount > 1 ? `-page-${number}` : ""}.pmd`,
              ),
              bytes: r.bytes,
            });
          }
        } finally {
          await pdf.close();
        }
      } else {
        const r = await convertImageToPmd(
          file,
          opts,
          (s) => ($("status").textContent = s),
        );
        entries.push({ filename: nameFor(`${stem}.pmd`), bytes: r.bytes });
      }
    }
    for (const e of entries) download(e.bytes, e.filename);
    if (entries.length > 1)
      download(await buildZip(entries).arrayBuffer(), "pmd-pages.zip");
    $("status").textContent = `Done. ${entries.length} PMD file(s) ready.`;
  } catch (e) {
    $("status").textContent = e.message;
  } finally {
    $("convert").disabled = false;
  }
};
for (const t of TEMPLATE_DEFINITIONS) {
  const b = document.createElement("button");
  b.textContent = t.name;
  b.onclick = async () => {
    try {
      download(
        blankPublication(await templateBytes(t.file)),
        `${t.slug}.pmd`,
      ).click();
    } catch (e) {
      $("status").textContent = e.message;
      $("converter").hidden = false;
    }
  };
  $("template-grid").append(b);
}
