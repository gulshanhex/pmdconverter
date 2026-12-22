# Interface capture evidence

The current numbered terminal screenshots (22 December 2026) use actual process output collected in a Linux PTY from PMD Converter 1.4.1 with Node 24.24.0 and Python 1.3.0 with Python 3.12.16. The renderer preserves the terminal's text and colors, and adds numbered arrows in the left gutter corresponding to the tutorial steps. It does not fabricate terminal output.

- [cli-dashboard.png](cli-dashboard.png): actual interactive menu with numbered actions.
- [cli-doctor.png](cli-doctor.png): actual versions and doctor checks.
- [cli-convert-inspect.png](cli-convert-inspect.png): actual image conversion and output geometry inspection.
- [cli-local-web.png](cli-local-web.png) and [cli-word.png](cli-word.png): actual local server/browser launcher output.
- [python-cli.png](python-cli.png): actual independent Python image and selected-PDF conversion.
- [Current CLI guide](../tutorials/cli.md) and [Python guide](../../python/README.md) map the annotations to instructions.

The optional [capture script](../scripts/capture_cli.py) uses synthetic artwork and PDF pages only. Earlier setup evidence is retained; those images show older real releases, not new platform or native-opening tests. The current web and Studio screenshots are from the actual installed loopback bundle with the external web blocked and an offline navigator state. They show synthetic bundled samples and newly created temporary Studio drafts. Each numbered pointer corresponds to the [installed browser tutorial](../tutorials/local-web.md); the marker inventory is [local-ui-markers.json](local-ui-markers.json). The [official website user guides](https://pmdconverter.app/tutorials/) describe current live Studio features; its separately released installed snapshot may lag the website.

No screenshot proves native PageMaker opening or physical Android support. Previous owner-manual opening and Android emulator evidence are described separately in the [verification record](../verification.md).
