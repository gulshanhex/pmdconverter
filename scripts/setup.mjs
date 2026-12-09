#!/usr/bin/env node
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
let step = 0;
async function run(label, command, args) {
  console.log(`\n[${++step}/3] ${label}…`);
  const started = Date.now();
  const heartbeat = setInterval(
    () =>
      console.log(
        `    Still running (${Math.round((Date.now() - started) / 1000)}s). Please keep this window open.`,
      ),
    8000,
  );
  try {
    await new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd: root,
        stdio: "inherit",
        shell: process.platform === "win32" && command === npm,
      });
      child.on("error", reject);
      child.on("exit", (code) =>
        code === 0
          ? resolve()
          : reject(new Error(`${label} failed (exit ${code}).`)),
      );
    });
  } finally {
    clearInterval(heartbeat);
  }
  console.log(
    `    OK · ${label} (${((Date.now() - started) / 1000).toFixed(1)}s)`,
  );
}
try {
  console.log(
    "\n◆ PMD CONVERTER · Guided setup\nInstallation has started. Every step reports success or failure.",
  );
  const [a, b, c] = process.versions.node.split(".").map(Number);
  if (a < 24 || (a === 24 && (b < 22 || (b === 22 && c < 3))))
    throw new Error("Use Node.js 24.22.3 or newer, then run setup again.");
  await run("Install dependencies", npm, [
    "ci",
    "--foreground-scripts",
    "--no-audit",
    "--no-fund",
  ]);
  await run("Verify converter and assets", process.execPath, [
    "cli/pmd-converter.mjs",
    "doctor",
  ]);
  if (process.argv.includes("--global"))
    await run("Install terminal command", npm, [
      "install",
      "--global",
      ".",
      "--foreground-scripts",
      "--no-audit",
      "--no-fund",
    ]);
  else {
    ++step;
    console.log("\n[3/3] Local launcher ready · npm run cli");
  }
  console.log(
    "\n✔ SETUP COMPLETE\n  Dashboard: " +
      (process.argv.includes("--global") ? "pmd-converter" : "npm run cli") +
      "\n  Local web: npm run web\n  Global command (optional): node scripts/setup.mjs --global\n",
  );
} catch (error) {
  console.error(
    `\n✖ SETUP FAILED: ${error.message}\nFix the error above and run node scripts/setup.mjs again.\n`,
  );
  process.exitCode = 1;
}
