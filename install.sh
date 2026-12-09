#!/usr/bin/env bash
set -euo pipefail
REPO_URL="${PMD_CONVERTER_REPO:-https://github.com/gulshanhex/pmdconverter.git}"
INSTALL_DIR="${PMD_CONVERTER_HOME:-$HOME/.local/share/pmd-converter}"
BIN_DIR="${PMD_CONVERTER_BIN:-$HOME/.local/bin}"
printf '\n◆ PMD CONVERTER · Installation started\n\n[1/4] Checking Node.js, npm and Git…\n'
for tool in node npm git; do command -v "$tool" >/dev/null || { printf '%s is missing. Install it and run this command again.\n' "$tool" >&2; exit 1; }; done
node -e 'const [a,b,c]=process.versions.node.split(".").map(Number);if(a<24||(a===24&&(b<22||(b===22&&c<3)))){console.error("Node.js 24.22.3 or newer is required.");process.exit(1)}'
printf '\n[2/4] Downloading or updating the repository…\n'
if [ -d "$INSTALL_DIR/.git" ]; then
  git -C "$INSTALL_DIR" pull --ff-only
elif [ -e "$INSTALL_DIR" ]; then
  printf 'Install destination already exists. Set PMD_CONVERTER_HOME to an empty path. No files were removed.\n' >&2; exit 1
else
  mkdir -p "$(dirname "$INSTALL_DIR")"; git clone --progress "$REPO_URL" "$INSTALL_DIR"
fi
printf '\n[3/4] Installing dependencies and verifying the tool…\n'
node "$INSTALL_DIR/scripts/setup.mjs"
printf '\n[4/4] Creating the terminal command…\n'
mkdir -p "$BIN_DIR"
ln -sfn "$INSTALL_DIR/cli/pmd-converter.mjs" "$BIN_DIR/pmd-converter"
ln -sfn "$INSTALL_DIR/cli/pmd-converter.mjs" "$BIN_DIR/pmdconverter"
chmod +x "$INSTALL_DIR/cli/pmd-converter.mjs" "$INSTALL_DIR/start-web.sh"
"$BIN_DIR/pmd-converter" --version
printf '\n✔ INSTALLATION COMPLETE\n  Command: %s/pmd-converter\n  Local web and Studio: %s/pmd-converter web\n  Alias: pmdconverter (same toolbox)\n  After installation, conversion works offline.\n' "$BIN_DIR" "$BIN_DIR"
case ":$PATH:" in *":$BIN_DIR:"*) printf '  PATH check: OK\n';; *) printf '  Add this folder to PATH: %s\n  Or run the full command path shown above.\n' "$BIN_DIR";; esac
