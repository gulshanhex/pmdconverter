#!/usr/bin/env node
import process from "node:process";
if (process.argv.includes("--no-color")) process.env.NO_COLOR = "1";
const { help, banner, info, failure, version } = await import("./lib/ui.mjs");
const { parse, convert, templates, doctor } =
  await import("./lib/commands.mjs");
const { startWeb, openBrowser } = await import("./lib/server.mjs");
async function web(v = {}, route = "") {
  const port = Number(v.port ?? 4177);
  if (!Number.isInteger(port) || port < 0 || port > 65535)
    throw new Error("Port must be an integer from 0 to 65535.");
  const { server, url } = await startWeb({ port });
  banner();
  info(`Local web app is running: ${url}${route}`);
  info("PDFs and images stay in your browser. No uploads.");
  info("Keep this terminal open. Press Ctrl+C to stop.");
  if (!v["no-open"] && !(await openBrowser(url + route)))
    info(`Open ${url}${route} in your browser.`);
  const stop = () =>
    server.close(() => {
      process.exitCode = 0;
    });
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  server.once("close", () => {
    process.removeListener("SIGINT", stop);
    process.removeListener("SIGTERM", stop);
  });
}
async function studio(v = {}) {
  await web(v, "adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/");
}
async function word(v = {}) {
  await web(v, "word-doc-and-docx-to-pagemaker-7-pmd-converter/");
}

async function main() {
  const { values: v, positionals } = parse(process.argv.slice(2));
  if (v.version) {
    console.log(version);
    return;
  }
  if (v.help) {
    help();
    return;
  }
  const [command, ...rest] = positionals;
  if (!command) {
    if (process.stdin.isTTY && process.stdout.isTTY) {
      const { dashboard } = await import("./lib/dashboard.mjs");
      await dashboard({ convert, templates, doctor, web, studio, word });
    } else help();
    return;
  }
  if (command === "convert") await convert(rest, v, process.env.PMD_PASSWORD);
  else if (command === "templates") await templates(rest[0], v);
  else if (command === "doctor") {
    if (!(await doctor(v)).ok) process.exitCode = 1;
  } else if (command === "web") await web(v);
  else if (command === "studio") await studio(v);
  else if (command === "word") await word(v);
  else if (command === "inspect") {
    if (rest.length !== 1)
      throw new Error("Usage: pmd-converter inspect file.pmd");
    const { inspectPmd } = await import("../src/node.js");
    const result = await inspectPmd(rest[0]);
    if (v.json) console.log(JSON.stringify(result));
    else {
      banner();
      info(
        `${result.widthMm.toFixed(2)} × ${result.heightMm.toFixed(2)} mm · ${result.orientation}`,
      );
      info(`${result.bytes.toLocaleString()} bytes · OLE2/CFB publication`);
      info(result.note);
    }
  } else if (command === "help") help();
  else if (/\.[a-z0-9]+$/i.test(command))
    await convert(positionals, v, process.env.PMD_PASSWORD);
  else throw new Error(`Unknown command: ${command}`);
}
try {
  await main();
} catch (error) {
  if (process.argv.includes("--json"))
    console.log(JSON.stringify({ ok: false, error: error.message }));
  else
    failure(
      error.code === "EADDRINUSE"
        ? "Port is in use. Try web --port 4178."
        : error.message,
    );
  process.exitCode = 1;
}
