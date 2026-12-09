#!/usr/bin/env bash
set -euo pipefail
REPO_URL="${PMD_CONVERTER_REPO:-https://github.com/gulshanhex/pmdconverter.git}"
INSTALL_DIR="${PMD_CONVERTER_HOME:-$HOME/.local/share/pmd-converter}"
BIN_DIR="${PMD_CONVERTER_BIN:-$HOME/.local/bin}"
command -v node >/dev/null || { echo 'Node.js 24 is required. Install it, then rerun.' >&2; exit 1; }
command -v npm >/dev/null || { echo 'npm is required for the one-time install.' >&2; exit 1; }
if [ -d "$INSTALL_DIR/.git" ]; then git -C "$INSTALL_DIR" pull --ff-only; else rm -rf "$INSTALL_DIR"; mkdir -p "$(dirname "$INSTALL_DIR")"; git clone "$REPO_URL" "$INSTALL_DIR"; fi
(cd "$INSTALL_DIR" && npm install --omit=dev)
mkdir -p "$BIN_DIR"
ln -sfn "$INSTALL_DIR/cli/pmd-converter.mjs" "$BIN_DIR/pmd-converter"
chmod +x "$INSTALL_DIR/cli/pmd-converter.mjs" "$INSTALL_DIR/start-web.sh"
echo "Installed at $INSTALL_DIR"
echo "Run: $BIN_DIR/pmd-converter"
echo "If $BIN_DIR is not on PATH: export PATH=\"$BIN_DIR:\$PATH\""
