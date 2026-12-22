# Convert PDFs and images with the PMD Converter terminal

Use the terminal when you want repeatable conversions, selected PDF pages, batches or output inspection. For a no-install visual preview, open [pmdconverter.app](https://pmdconverter.app/). The engine repository is [gulshanhex/pmdconverter](https://github.com/gulshanhex/pmdconverter).

## 1. Install and verify

Follow the [installation guide](../installation.md) or [Android/Termux guide](../termux.md). In the shell where the command is installed, run:

```sh
node --version
pmd-converter --version
pmd-converter doctor
pmd-converter --help
```

The CLI needs Node.js 24.22.3 or newer and compatible native dependencies. In a source checkout, replace `pmd-converter` with `npm run cli --` in these examples. Both global aliases, `pmdconverter` and `pmd-converter`, run the same program. On Windows PowerShell, use `pmd-converter.cmd` if the wrapper script is restricted by policy.

![Actual doctor output with numbered pointers to version and validation commands](../screenshots/cli-doctor.png)

1. Check the installed Node version against the minimum requirement.
2. Check the installed PMD Converter engine version.
3. Run doctor; continue only when environment, native rendering, templates and local app checks pass. Open help to find options supported by your actual version.

## 2. Understand the interactive dashboard

Run `pmd-converter` without arguments in a terminal supporting arrow keys. Use ↑/↓ to move, Enter to choose and Ctrl+C to cancel. The guided converter asks for input files, conversion settings and an output; the `word`, `web` and `studio` items launch a browser, not a native Word/Studio terminal editor.

![Numbered arrows point to each real interactive menu entry](../screenshots/cli-dashboard.png)

1. **PDF → PMD:** choose a PDF and selected page range; ZIP is useful for multiple pages.
2. **Word → PMD:** open the local browser Word converter; review rendered pages before export.
3. **Image → PMD:** choose artwork, target paper size and placement.
4. **Blank templates:** select one of 22 native blank page presets and save it.
5. **Run local web app:** launches the installed browser toolbox.
6. **PMD Design Studio:** opens the browser-only new-layout maker.
7. **Inspect a PMD file:** read structural and geometry information.
8. **Check installation:** run doctor.
9. **Exit:** return to your shell.

Use arrow keys to highlight the desired entry and Enter to choose it; Ctrl+C cancels.

## 3. Convert a single image

Use files you own or a synthetic example. Quote a path containing spaces. Select an image preset only when you want that physical page size (`--preset` applies to image conversion, not PDF page resizing). The CLI can rotate the chosen preset to match the source image orientation; inspect the result rather than assuming a fixed portrait orientation.

```sh
pmd-converter templates
pmd-converter convert "sample photo.png" -o photo.pmd --preset a4-portrait --placement margins --dpi 150 --quality 92
pmd-converter inspect photo.pmd
```

- The first command lists the 22 native blank sheet presets.

![Numbered actual image conversion and inspection output](../screenshots/cli-convert-inspect.png)

1. Execute the conversion command. The process prints the render, packaging and successful-save stages.
2. Execute Inspect with the same output filename. Read the size/orientation and remember that this is a container check, not a native PageMaker opening test.

- `--placement margins` fits artwork inside the default margin region; `uniform`, `full` and `template` are alternative placements. `full` places the image across the sheet while preserving aspect ratio; check the actual output for borders/whitespace.
- `--dpi auto` (default) chooses a safe resolution; an explicit 24–300 is a target and may be reduced to fit the PMD stream budget. Quality accepts 1–100.
- `inspect` reports container geometry, not a visual proof or native PageMaker opening test. See [physical verification](../verification.md).

## 4. Convert one PDF page, selected pages or a batch

```sh
# One selected PDF page produces one PMD
pmd-converter convert book.pdf --pages 2 -o page-2.pmd
# A selection of existing page numbers is one PMD per source page, in a ZIP
pmd-converter convert book.pdf --pages 1-3,5 -o pages.zip
# Alternatively, write the PMDs directly into a folder
pmd-converter convert book.pdf --out-dir out-pages
# Multiple image files in one ZIP
pmd-converter convert photo.png scan.jpg -o images.zip
```

`--pages` applies only to PDFs; page numbers begin at 1 and must exist. Each selected page becomes an individual PMD, not a combined multipage PMD. Use either `-o` or `--out-dir`, not both. If a file exists, conversion stops unless you intentionally pass `--force`. For encrypted documents, use the dashboard's masked password prompt or set `PMD_PASSWORD` in the process environment; do not paste a real password into shell examples or commit it.

## 5. Inspect and save a native blank template

```sh
pmd-converter templates a4-portrait -o blank.pmd
pmd-converter inspect blank.pmd --json
```

A blank template is native blank PageMaker data. Unlike a converted nonblank page, it has no embedded artwork. You can also [download blank PMD templates](https://pmdconverter.app/pagemaker-7-blank-templates/) in your browser.

## 6. Local visual workspace and Word

```sh
pmd-converter web --port 8765 --no-open
# Stop the server with Ctrl+C when finished, then choose another launcher if desired
pmd-converter studio --port 8765 --no-open
pmd-converter word --port 8765 --no-open
```

![Numbered real local Word browser launcher output](../screenshots/cli-word.png)

1. The command prints the precise loopback URL of the browser tool; use the printed address rather than the example address.
2. Leave the terminal open while working. Press Ctrl+C when finished to stop the local server.

Each command prints a URL bound to `127.0.0.1`. Keep its terminal open and paste the exact URL into your browser. Run one launcher on that port at a time. The local bundle includes Word conversion and Studio; neither is a native CLI conversion command. For Word, review fonts, pagination and pictures in the browser preview. For supported Studio features on each device, see the [desktop](https://pmdconverter.app/tutorials/design-studio-desktop/) and [phone](https://pmdconverter.app/tutorials/design-studio-phone/) guides. Reuse the same origin and port for drafts; use the project backup to move them.

## 7. Machine-readable output and troubleshooting

Use `--json` for a single final result. A failed CLI conversion exits nonzero; do not treat JSON output or a structural inspection alone as proof that a receiver's PageMaker opens the file.

```sh
pmd-converter convert photo.png -o photo.pmd --json
```

Check the output path before copying it elsewhere. In Adobe PageMaker 7 use **File > Open** and compare page size and appearance. Nonblank conversions are flattened page artwork, not reconstructed editable text or shapes. A newly authored Studio project keeps editable elements in its `.pmd-studio.json` backup; the PMD export does not.

If you see a native module error, start with doctor and [installation troubleshooting](../installation.md). For Python without Node, see the [native Python guide](../../python/README.md). [Official site and tutorials](https://pmdconverter.app/tutorials/).
