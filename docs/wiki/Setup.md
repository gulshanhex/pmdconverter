# Setup

## Fastest install: a published release

Install Node.js 24.22.3 or newer, then download the `pmd-converter-*.tgz` asset from [GitHub Releases](https://github.com/gulshanhex/pmdconverter/releases). Open a terminal in that folder and substitute the exact filename you downloaded:

```sh
npm install --global ./pmd-converter-VERSION.tgz --foreground-scripts
pmd-converter doctor
pmd-converter web
```

Use `npm.cmd` and `pmd-converter.cmd` on Windows PowerShell if the `.ps1` wrappers are blocked; do not change the execution policy just for this. A GitHub source archive is not the installable tarball. See [Native Python](Native-Python) for a separate wheel-based setup.

## Build from a source checkout

Install Node 24.22.3+, npm and Git. Clone the repository, run `node scripts/setup.mjs`, then `npm run cli`. To register both aliases, run `npm install --global . --foreground-scripts`. Use `pmdconverter doctor` to check the installation.

Windows users can run `install.cmd` from a checkout or use `install.ps1`. macOS/Linux users can use `install.sh`. Installers show progress and stop on errors. Existing non-Git install destinations are preserved.

## Android / Termux

Follow [Termux](Termux) for the current Node path, storage permissions, examples and offline server. Compatible platform dependencies and doctor verification are required. The prior emulator is evidence only, not a physical-phone or Python/Android test.

## Native Python

Create a virtual environment and run `python -m pip install ./python` from a source checkout, or install the wheel from Releases. Pillow decodes images; pypdfium2 renders PDFs. This path does not require Node, npm or a JS subprocess. Platform wheels are required for PDFium; Android support is not assumed.

## Offline workspace

After installation, run `pmdconverter web --no-open`. Open its printed loopback URL in a modern browser. PDF, image, Word and Studio assets are bundled; no Astro installation is needed on the user's machine. Keep the server/port stable to retain the same draft origin. The hosted PWA separately requires online verification for conversion/export.

[Installation details](https://github.com/gulshanhex/pmdconverter/blob/main/docs/installation.md) · [Termux notes](https://github.com/gulshanhex/pmdconverter/blob/main/docs/termux.md) · [Usage](Usage)

[Official site](https://pmdconverter.app/) · [Browser tutorials](https://pmdconverter.app/tutorials/)
