import { cp, rm, mkdir, readFile, writeFile } from "node:fs/promises";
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
const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const site = JSON.parse(await readFile(join(source, "version.json"), "utf8"));
// A bundled snapshot has no self-referential Git SHA. Report its real package
// version instead of presenting the site's previous HEAD as this release.
await writeFile(join(target, "version.json"), JSON.stringify({
  version: pkg.version, runtime: "installed", bundledSiteVersion: site.version,
}) + "\n");
console.log(
  "Bundled local web app + Studio. Local runtime bypasses online verification and service workers.",
);
