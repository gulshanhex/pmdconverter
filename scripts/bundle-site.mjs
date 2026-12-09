import { cp, rm, mkdir, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const source = resolve(process.argv[2] || "../pmdconverter-site/dist");
await readFile(join(source, "studio/index.html"));
const target = join(root, "public/app");
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
await cp(source, target, {
  recursive: true,
  filter: (path) =>
    !/(?:^|\/)(?:sw\.js|_headers|_redirects)$/.test(path) &&
    !path.includes("/assets/pdfjs") &&
    !path.includes("/assets/templates"),
});
console.log(
  "Bundled local web app + Studio. Local runtime bypasses online verification and service workers.",
);
