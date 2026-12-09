# PMD Converter

Open-source MIT-licensed tools for converting images and PDF pages into Adobe PageMaker 7 `.pmd` publications. The reusable JavaScript module is separate from the Astro website, so other projects can use the engine or build their own UI in any language.

## Fastest install: curl on Linux or macOS

The installer needs internet only once. After installation, the command runs locally.

```bash
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmd-converter
```

The installer clones this repository into `~/.local/share/pmd-converter`, runs `npm install`, and creates `~/.local/bin/pmd-converter`. It requires Node.js 24 and npm for the one-time installation.

## Android phone with Termux

Termux is supported. Install the runtime once, then use the same terminal UI on the phone:

```bash
pkg update && pkg install nodejs git python curl
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmd-converter
```

For files in Android shared storage, run `termux-setup-storage`, then use paths such as `/sdcard/Download/input.png`. The standalone browser tool is available at `http://127.0.0.1:8765/web/` after `./start-web.sh 8765`. See [docs/termux.md](./docs/termux.md).

## Install from GitHub manually

```bash
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
npm install
pmd-converter
```

You can also install the local package globally:

```bash
npm install -g .
pmd-converter
```

For Windows PowerShell, download `install.ps1` from this repository and run it from an elevated or user PowerShell session:

```powershell
irm https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.ps1 | iex
```

## Terminal UI

Run the command without arguments. A guided terminal menu opens:

```bash
pmd-converter
```

Choose image conversion, enter the input path, output path, optional DPI, and JPEG quality. The existing direct command remains available:

```bash
pmd-converter ./input.png --output ./output.pmd --dpi 150 --quality 92
```

Useful checks:

```bash
pmd-converter --help
pmd-converter --version
```

## Standalone web tool without Astro

The repository includes a plain HTML/CSS/JavaScript tool under `web/`. It uses the reusable browser module directly and does not require Astro.

```bash
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
npm install
./start-web.sh
```

Open `http://localhost:8000/web/`. Use `python3 -m http.server 8000 --directory .` if the shell script is not executable. PDF and image conversion runs in the browser, and files are not uploaded by this standalone tool.

## Python bridge

The Python package provides a Python-friendly command and function while reusing the tested PMD engine installed by the GitHub/Node setup:

```bash
cd pmdconverter
python3 -m venv .venv
. .venv/bin/activate
python -m pip install ./python
python -m pmd_converter ./input.png --output ./output.pmd
```

Python code can call the same tool:

```python
from pmd_converter import convert_image
convert_image("input.png", "output.pmd", dpi=150, quality=92)
```

The Python bridge expects `pmd-converter` to be available on `PATH`. This keeps the binary writer in one tested implementation while making the tool easy to call from Python scripts.

## JavaScript browser API

```js
import { openPdf, convertImageToPmd } from 'pmd-converter';

const pdf = await openPdf(file, {
  pdfjsPath: '/assets/pdfjs/pdf.mjs',
  templatesPath: '/assets/templates/'
});
try {
  const result = await pdf.convertPage(1);
  const blob = new Blob([result.bytes], { type: 'application/octet-stream' });
} finally {
  await pdf.close();
}
```

The package also exports `convertImageToPmd`, `buildZip`, TypeScript declarations, and low-level writer, geometry, image encoder, and ZIP subpaths.

## Verify a checkout

```bash
npm run check
npm run cli -- --help
python3 -m py_compile python/pmd_converter/*.py
```

Browser PDF conversion needs `public/assets/pdfjs/` and `public/assets/templates/` served from the same origin over HTTPS or localhost.

## Related projects and documentation

- Module and tools: https://github.com/gulshanhex/pmdconverter
- Site source: https://github.com/gulshanhex/pmdconverter-site
- Hosted site: https://pmdconverter.app
- Site installation tutorial: https://pmdconverter.app/tutorials/cli/
- Python bridge reference: [python/README.md](./python/README.md)
- Architecture: [docs/architecture.md](./docs/architecture.md)

## License

MIT. See [LICENSE](./LICENSE) and [THIRD_PARTY.md](./THIRD_PARTY.md).
