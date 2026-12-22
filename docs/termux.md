# Android / Termux: PMD Converter on your phone

If you only need the browser converter, open [pmdconverter.app](https://pmdconverter.app/) in your Android browser. Termux gives you the **Node terminal toolbox and installed, local browser workspace**, with no network requirement for conversion after a successful installation. It is not an Android version of Adobe PageMaker 7 and it does not itself open existing PMD files.

## 1. Install and update Termux

Use the [official Termux installation instructions](https://github.com/termux/termux-app#installation) to get a supported build; keep Termux and any plugins from the same release source. Back up your existing Termux home before switching installation sources. Allow enough free storage for Node, native dependencies and the bundled browser application. Use the [official package troubleshooting guide](https://github.com/termux/termux-packages/wiki/Package-Management) for repository errors.

Open Termux and enter each line separately:

```sh
pkg update
pkg upgrade
pkg install nodejs-lts git curl
node --version
npm --version
```

Node must report version **24.22.3 or later**. If the first Node command fails because `libc++` is outdated, finish the package upgrade first. If the repository's LTS package is too old, check its available Node package versions before continuing. Do not install both Node packages indiscriminately.

## 2. Install PMD Converter and check it

Use the same installer as on Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmdconverter --version
pmdconverter doctor
```

The installer clones/updates an existing Git checkout, installs dependencies, and runs verification before reporting success. If you prefer to inspect the script/code first:

```sh
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
node scripts/setup.mjs
npm run cli
```

A source checkout's command is `npm run cli -- <arguments>` until you install globally or use the installer. Do not run npm installs in shared storage; keep the checkout in Termux's private home.

Android lacks Sharp's usual Linux native prebuilt. The optional `@img/sharp-wasm32` dependency matches Sharp's version and provides an Android fallback; keep optional dependencies enabled. An older checkout lacking it can run `npm install --no-save @img/sharp-wasm32@0.35.6` inside that checkout, then run doctor again. Native canvas/PDF decoding still requires compatible binaries. If doctor reports a failure, fix the first failed check instead of assuming conversion succeeds.

## 3. Work with an image or PDF from Android Downloads

If you want to open the shared Downloads folder from Termux, run:

```sh
termux-setup-storage
```

Android will request shared-storage permission. This is optional for files already in Termux's private home. Once permission is granted, check the files with `ls "$HOME/storage/downloads"`. Substitute your real filenames below:

```sh
cd "$HOME/storage/downloads"
pmdconverter convert "photo.jpg" -o "photo.pmd" --preset a4-portrait
pmdconverter inspect "photo.pmd"
pmdconverter convert "book.pdf" --pages 1-3 -o "pages.zip"
pmdconverter templates a4-portrait -o "blank.pmd"
```

Use page numbers actually present in your PDF. Every selected page exports one PMD, so more than one page needs ZIP or `--out-dir`. Use a new file name rather than overwriting. Android Files can open the Downloads folder to copy/share PMD or ZIP; opening/editing native PMD requires Adobe PageMaker 7 on a compatible desktop machine.

## 4. Local browser workspace and Studio from Termux

1. Start the server in Termux:

   ```sh
   pmdconverter web --port 8765 --no-open
   ```

2. Open the exact printed `http://127.0.0.1:8765/` URL in your Android browser. Leave the Termux server running while you work. Choose PDF, Image, Word, Studio or Templates. You do not need to expose the server to other devices.
3. Use the browser's file chooser to select your input. In Studio, use **Canvas**, **Pages & layers**, **Properties** and **Quick actions**. For the supported phone workflows, see the illustrated [phone Design Studio guide](https://pmdconverter.app/tutorials/design-studio-phone/) and [image converter guide](https://pmdconverter.app/tutorials/image-to-pagemaker-7-pmd/).
4. Save a Studio backup before changing port, domain, browser or clearing browser data. Drafts remain associated with a specific origin. The files never become separate editable objects inside the exported PMD.
5. When done, stop the local server with Ctrl+C. If Android stops Termux in the background, return to Termux and restart using the same port. If the port is busy, stop the other instance first where practical.

You may also launch `pmdconverter studio --port 8765 --no-open` or `pmdconverter word --port 8765 --no-open`. Run one launcher per port. Word is a **browser launcher**, not direct native DOC/DOCX conversion. The installed workspace uses local decoding, whereas the official hosted [PMD Converter](https://pmdconverter.app/) verifies its online runtime before conversion or export. Keep the original document and check the browser preview before exporting.

## 5. Python on Termux is a separate question

The [native Python package](../python/README.md) does not use Node, but requires Pillow and pypdfium2 with a compatible PDFium binary. Linux `manylinux` wheel compatibility does not establish Android compatibility. Native Python/Termux is not verified; do not assume installing the source package automatically supplies a working Android PDF renderer. Use the tested Node/Termux path above or the official hosted site for Android when native Python dependencies are unavailable.

## Verification scope

Previous project testing used an **Android API 37 ARM64 emulator**, official Termux 0.118.3 and Node 24.23.0, after upgrading packages. `npm ci`, doctor with the WASM Sharp fallback, 22-template verification, blank template, image conversion and PDF conversion passed. The recorded example image and PDF PMDs were 146,432 and 1,739,264 bytes. The server started on port 8765. This is earlier emulator evidence, not a new physical Android device/Touch Studio/Python test of this package refresh.

[CLI tutorial](tutorials/cli.md) · [Installation troubleshooting](installation.md) · [Official website](https://pmdconverter.app/)
