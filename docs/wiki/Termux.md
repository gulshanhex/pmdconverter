# Android / Termux

Termux is optional; the official [PMD Converter website](https://pmdconverter.app/) works directly in supported Android browsers. The Node CLI/local web bundle can run conversion offline after installation. It is not a native Android PageMaker editor.

1. Install a supported Termux build via [Termux's official instructions](https://github.com/termux/termux-app#installation).
2. Run `pkg update`, `pkg upgrade` and `pkg install nodejs-lts git curl`. Confirm Node 24.22.3+ and npm.
3. Run the install and verification commands:

   ```sh
   curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
   export PATH="$HOME/.local/bin:$PATH"
   pmdconverter doctor
   ```

4. For shared Downloads, use `termux-setup-storage` and grant permission if desired. Keep the engine checkout in private Termux home. The CLI can read images/PDFs from your own files:

   ```sh
   cd "$HOME/storage/downloads"
   pmdconverter convert "photo.jpg" -o "photo.pmd"
   pmdconverter convert "book.pdf" --pages 1-3 -o "pages.zip"
   pmdconverter inspect "photo.pmd"
   ```

5. Start `pmdconverter web --port 8765 --no-open`; open its printed loopback URL on your Android browser while Termux remains running. Use the [phone Studio tutorial](https://pmdconverter.app/tutorials/design-studio-phone/). Back up drafts before changing origin/port or clearing storage.

A previous ARM64 Android API 37 Termux emulator test validated installation, doctor, template/image/PDF conversion and local server startup using Sharp WASM fallback. Physical Android and native Python/Android are not verified. For package troubleshooting, exact example commands and platform details, read the [full Termux guide](https://github.com/gulshanhex/pmdconverter/blob/main/docs/termux.md).

[Setup](Setup) · [Usage](Usage) · [Native Python](Native-Python) · [Official site](https://pmdconverter.app/)
