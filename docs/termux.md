# Android / Termux

Use a current official Termux build, then upgrade its packages before installing Node. The Android emulator test used Termux 0.118.3, Android API 37 ARM64 and Node 24.23.0. A bootstrap with outdated libc++ could not start Node; upgrading packages fixed it.

```sh
pkg update && pkg upgrade
pkg install nodejs-lts git curl
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmdconverter doctor
pmdconverter web --port 8765 --no-open
```

Open `http://127.0.0.1:8765/` in the Android browser. The installed browser app and Studio use local decoding and work offline after setup. Keep the same port to return to drafts. Use `termux-setup-storage` only when you want shared storage access.

Android lacks a standard Sharp native prebuilt. The package includes the matching optional `@img/sharp-wasm32` dependency, which Sharp uses as its fallback. Keep optional dependencies enabled in npm. If an older installation lacks it, run `npm install --no-save @img/sharp-wasm32@0.35.6` in the checkout, then rerun doctor.

Actual emulator checks passed: npm install, doctor with WASM Sharp, blank-template export, image conversion and PDF conversion (146,432-byte image PMD and 1,739,264-byte PDF PMD). The local server started on port 8765. This is emulator evidence; a physical Android device and Android browser touch/export were not exercised. Native Python requires a compatible PDFium platform wheel; Android Python support is not claimed.
