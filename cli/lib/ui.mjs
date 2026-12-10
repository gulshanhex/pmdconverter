import { readFile } from "node:fs/promises";
const pkg = JSON.parse(
  await readFile(new URL("../../package.json", import.meta.url)),
);
export const version = pkg.version;
const enabled =
  !("NO_COLOR" in process.env) &&
  process.env.TERM !== "dumb" &&
  (process.stdout.isTTY || process.env.FORCE_COLOR);
const paint = (code) => (value) =>
  enabled ? `\x1b[${code}m${value}\x1b[0m` : String(value);
export const color = {
  cyan: paint("38;5;81"),
  mint: paint("38;5;120"),
  dim: paint("2"),
  bold: paint("1"),
  red: paint("31"),
};
export const safe = (text) => String(text).replace(/[\x00-\x1f\x7f-\x9f]/g, "");
export function banner() {
  console.log(
    `\n  ${color.cyan("◆")}  ${color.bold("PMD CONVERTER")}  ${color.dim(`v${version}`)}\n  ${color.dim("CREATE LOCALLY. MAKE IT PRINT-READY.")}\n  ${color.cyan("━".repeat(Math.max(12, Math.min(64, (process.stdout.columns || 80) - 4))))}\n`,
  );
}
export function success(message) {
  console.log(`  ${color.mint("✔")} ${safe(message)}`);
}
export function info(message) {
  console.log(`  ${color.cyan("›")} ${safe(message)}`);
}
export function failure(message) {
  console.error(
    `\n  ${color.red("✖")} ${safe(message)}\n  ${color.dim("Run pmd-converter --help or pmd-converter doctor for help.")}\n`,
  );
}
export function progress(stage, current = 0, total = 1) {
  const filled = Math.round((current / total) * 20);
  console.log(
    `  ${color.cyan("█".repeat(filled))}${color.dim("░".repeat(20 - filled))} ${color.dim(`${current}/${total}`)}  ${safe(stage)}`,
  );
}
export function help() {
  banner();
  console.log(`  ${color.bold("YOUR LOCAL TOOLBOX")}\n
  ${color.cyan("pmd-converter")}                 Interactive mode · dashboard
  ${color.cyan("pmd-converter convert <files>")} Convert PDFs and images
  ${color.cyan("pmd-converter templates")}       Browse 22 blank page presets
  ${color.cyan("pmd-converter inspect <file>")}  Check PMD container and dimensions
  ${color.cyan("pmd-converter web")}             Start the local browser converter
  ${color.cyan("pmd-converter studio")}          Open Design Studio in your browser
  ${color.cyan("pmd-converter word")}            Open local DOC/DOCX converter in your browser
  ${color.cyan("pmd-converter doctor")}          Verify this installation

  ${color.bold("CONVERSION OPTIONS")}
  -o, --output <file>      One PMD, or a batch .zip
      --out-dir <folder>   Separate PMDs for pages / files
      --pages 1-3,5        PDF page selection (default: all)
      --dpi auto|24..300   Starting resolution
      --quality 1..100     JPEG quality (default: 92)
      --preset <slug>      Image page size (default: auto)
      --placement <mode>   margins | uniform | full | template
      --no-auto-fit        Reject oversized pages
      --no-annotations     Exclude PDF annotations
      --no-blank           Disable compact blank templates
      --force              Replace an existing output
      --json               Machine-readable final result
      --no-color           Plain text (also respects NO_COLOR)

  ${color.bold("EXAMPLES")}
  pmd-converter convert book.pdf --pages 1-3 -o pages.zip
  pmd-converter photo.png -o photo.pmd --dpi 150
  pmd-converter templates a4-portrait -o blank.pmd
  pmd-converter web --port 4177 --no-open
  pmd-converter studio --no-open

  ${color.dim("Studio is browser-only. One image per exported PMD page.")}
  ${color.dim("Ctrl+C cancels. No documents are uploaded.")}\n`);
}
