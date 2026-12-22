# Troubleshooting the engine and local tools

Start with `pmd-converter --version` and `pmd-converter doctor`. If a browser app on loopback cannot open, keep its terminal running, use the exact URL printed, and try a different port only if that port is in use. Use your original port when recovering drafts.

- **Setup fails:** read the first failed step, check the supported Node version, npm/Git access and native dependency installation. The installer does not declare success after a failed check.
- **Word fonts or pagination differ:** Word rendering uses browser fonts, not Microsoft Word. Install the required font or use a PDF exported from Word for exact source pagination. Inspect Hindi/other scripts, tables and page breaks in the PDF preview.
- **Corrupt/oversized files:** use a valid supported file and split large documents. The browser enforces document and render limits. No failed conversion should require uploading private content.
- **Large PMD:** reduce DPI/quality or split output. PMD geometry and CFB payload limits are enforced; one source page produces one PMD.
- **Hosted export blocked offline:** reconnect for same-origin verification, or use the installed loopback app for offline conversion. Draft editing and saving remain local.
- **Draft missing:** return to the same browser, origin and port. Import a project backup when moving domains. Clearing browser data deletes drafts.
- **Save failure/conflict:** use Retry/Backup or make a conflict copy. Do not clear storage before recovering the draft.
- **Termux native dependency failure:** first upgrade packages and confirm Node 24.22.3+; ensure optional Sharp WASM dependencies are installed, then rerun doctor. See [Termux](Termux).
- **PageMaker compatibility:** byte/container tests are not a substitute for opening the file in your PageMaker installation. Consult the release verification notes for the platforms actually exercised.

[PageMaker acceptance checklist](PageMaker-verification)

[Report an issue](https://github.com/gulshanhex/pmdconverter/issues) with version, OS, error and a synthetic reproducer. Do not attach confidential files.

[Official site](https://pmdconverter.app/) · [Browser tutorials](https://pmdconverter.app/tutorials/)

- **Release package hash differs:** stop, download the exact matching archive and its SHA-256 file again from [GitHub Releases](https://github.com/gulshanhex/pmdconverter/releases). Do not install a mismatched file.
