# Android / Termux

Install Node.js, npm, Git and curl in Termux, then run the shell installer. It prints visible progress and validates the actual native modules on your device. Node.js must meet the package engine version.

```sh
pkg update
pkg install nodejs git curl
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
termux-setup-storage
pmd-converter doctor
pmd-converter /sdcard/Download/input.png -o /sdcard/Download/output.pmd
pmd-converter web --port 8765 --no-open
```

Open `http://127.0.0.1:8765/` in the Android browser. The packaged browser app and local Studio use browser decoding and work without internet after all dependencies/assets are installed. Keep the same port to retain access to local drafts.

Sharp and native canvas depend on platform binaries or a working native build environment; Android native CLI conversion has not been exercised in this change. Do not treat a successful desktop test as Android certification. The source-only HTML converter in `web/` can also be served with Python when a native Node installation is unavailable; see that directory’s source and asset paths.
