import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
const root = fileURLToPath(new URL("../../", import.meta.url));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".webmanifest": "application/manifest+json",
  ".pdf": "application/pdf",
};
export async function openBrowser(url) {
  const command =
    process.platform === "darwin"
      ? "open"
      : process.platform === "win32"
        ? "rundll32"
        : "xdg-open";
  const args =
    process.platform === "win32" ? ["url.dll,FileProtocolHandler", url] : [url];
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: "ignore" });
    child.on("error", () => resolve(false));
    child.on("exit", (code) => resolve(code === 0));
  });
}
export async function startWeb({ port = 4177 } = {}) {
  const server = createServer(async (request, response) => {
    try {
      if (!["GET", "HEAD"].includes(request.method)) {
        response.writeHead(405);
        response.end();
        return;
      }
      const pathname = decodeURIComponent(
        new URL(request.url, "http://localhost").pathname,
      );
      if (pathname === "/web" || pathname === "/web/") {
        response.writeHead(302, { Location: "/" });
        response.end();
        return;
      }
      // Preserve the previously printed Studio launcher URL on the installed bundle.
      if (pathname === "/pmd-design-studio" || pathname === "/pmd-design-studio/") {
        response.writeHead(302, { Location: "/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/" });
        response.end();
        return;
      }
      let base, relative;
      if (pathname.startsWith("/src/")) {
        base = resolve(root, "src");
        relative = pathname.slice(5);
      } else if (pathname.startsWith("/assets/")) {
        base = resolve(root, "public/assets");
        relative = pathname.slice(8);
      } else {
        base = resolve(root, "public/tool");
        relative = pathname === "/" ? "index.html" : pathname.slice(1);
      }
      // A release bundles the complete Studio/site; source checkouts retain the small standalone converter.
      if (!pathname.startsWith("/src/") && !pathname.startsWith("/assets/")) {
        const app = resolve(root, "public/app");
        try {
          await stat(resolve(app, "studio/index.html"));
          base = app;
          relative = pathname.slice(1) || "index.html";
          if (!extname(relative))
            relative = relative.replace(/\/$/, "") + "/index.html";
        } catch {}
      }
      if (pathname.startsWith("/assets/")) {
        try {
          await stat(resolve(base, relative));
        } catch {
          base = resolve(root, "public/app/assets");
        }
      }
      const file = resolve(base, relative);
      if (!file.startsWith(base + sep) || !(await stat(file)).isFile())
        throw new Error("Not found");
      response.writeHead(200, {
        "Content-Type": mime[extname(file)] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      });
      let bytes = await readFile(file);
      if (extname(file) === ".html")
        bytes = Buffer.from(
          bytes
            .toString()
            .replace(
              /<head(?:\s[^>]*)?>/i,
              '$&<meta name="pmd-runtime" content="installed">',
            ),
        );
      response.end(request.method === "HEAD" ? undefined : bytes);
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain" });
      response.end("Not found");
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}
