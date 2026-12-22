# Installation and troubleshooting

[Official online tools](https://pmdconverter.app/) · [Versioned GitHub release assets](https://github.com/gulshanhex/pmdconverter/releases) · [CLI walkthrough](tutorials/cli.md)

Use `node scripts/setup.mjs` inside a checkout, `install.cmd` on Windows, or the remote installers in the README. Expect numbered steps, dependency logs, doctor results and a final success line. If a command is taking a while, setup emits “Still running” every eight seconds. A failed dependency or verification step returns a nonzero exit status.

![Installation checks](screenshots/cli-setup.png)

## Command not found

A checkout is local: run `npm run cli`. Both `pmdconverter` and `pmd-converter` launch the same tool. For global commands, run `npm install --global . --foreground-scripts`. The remote installers print their command folder; add that folder to PATH or use the printed full path. Open a new terminal after changing PATH.

## Native dependencies fail

Use Node.js 24.22.3 or newer and allow optional platform dependencies. Retry `npm ci --foreground-scripts`, then `npm run doctor`. Doctor tests an actual image encode, native canvas/PDF engine and checksums of all blank templates. It also verifies that the local Studio bundle is present. Unsupported platforms may need a native build; see the upstream dependency documentation and the Termux guide.

## Output exists

Choose a new output name, or intentionally replace it with `--force`. The CLI does not overwrite an output by default. For multiple PDF pages, choose `.zip` output or `--out-dir`.

## Local web app

`pmd-converter web --port 4177 --no-open` prints a loopback URL. Open it manually and leave the terminal running. If the port is busy, choose another; drafts are tied to browser + host + port, so download a project backup before switching. Local conversion and Studio export do not need internet after installation.

## Python installation

Use the [independent Python installation guide](../python/README.md). It is not a bridge that calls Node. Use a virtual environment and compatible Pillow/PDFium wheels, then test with `python -m pmd_converter --help`. Native Android Python is not verified; the [Termux guide](termux.md) covers the Node path.

## Hosted PWA

The hosted site intentionally requires a live same-origin engine verification before PDF/image conversion and Studio PMD export. Editing and saving a Studio draft stay local. A dropped connection must not remove the draft; reconnect and retry export.
