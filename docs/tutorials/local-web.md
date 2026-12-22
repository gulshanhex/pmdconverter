# Installed browser toolbox: six tools and offline Design Studio

The installed application is a loopback web workspace that runs on your computer (or on Android through [Termux](../termux.md)). Unlike the continuously deployed [official website](https://pmdconverter.app/), this packaged snapshot skips hosted online verification. After installing compatible dependencies, run:

```sh
pmd-converter web --port 8765 --no-open
```

Open the exact printed local URL in your browser. The examples below were captured from the actual installed Linux loopback runtime with external requests blocked, offline state simulated and disposable sample projects. They do not imply physical Android/iOS verification. All nonblank PMD exports contain flattened artwork, not separately editable existing PageMaker objects.

## 1. Choose the correct tool

![Numbered local browser tool selection on the installed homepage](../screenshots/local-web.png)

1. **Convert PDF:** choose source PDF pages for individual PMDs or ZIP; see [the PDF guide](https://pmdconverter.app/tutorials/convert-pdf-to-pmd-and-open-in-pagemaker-7/).
2. **Convert image:** choose supported artwork and output sheet size; see [the image guide](https://pmdconverter.app/tutorials/image-to-pagemaker-7-pmd/).
3. **Convert Word:** open DOC/DOCX and inspect the rendered preview before conversion; see [the Word guide](https://pmdconverter.app/tutorials/word-to-pmd-converter/).
4. **Open Studio:** create a new editable project from scratch or a starter edition.
5. **Browse templates:** select one of 22 blank native PageMaker sheet presets. A blank template contains no placed source artwork.
6. **Browse Editorial:** open Studio's Editorial purpose filter and select an editable publication. Editorial starter designs are not the blank native PMD preset catalog.

## 2. PDF to PMD, with a sample file

Open PDF to PMD, use the Try Sample File button or choose your own document, then review the output sheet size before conversion. Choosing a target sheet fits the source proportionally; review the actual preview. The following installed view shows a synthetic sample.

![Actual PDF sample preview with numbered pointers](../screenshots/site-home.png)

1. Select pages using the thumbnails, Select all/none, or page-range input.
2. Review the rendered page in the preview, including physical page dimensions and margin region.
3. Choose placement before export. Set DPI/quality only as needed; actual DPI can adapt within the stream budget. Scroll to the Convert action and download the result(s).

Every selected source page produces a separate PMD. Download a ZIP for multiple pages. Open each PMD using Adobe PageMaker 7's File > Open to verify its appearance and size. The site does not reconstruct source text as native editable PageMaker text.

## 3. Image to PMD

Open Image to PMD and use Try Sample File or choose your artwork.

![Actual installed image conversion settings and preview with pointers](../screenshots/image-tool.png)

1. Choose paper preset or automatic size; the preset can adjust to the image orientation.
2. Choose how artwork is placed relative to the page and margins.
3. Inspect the preview, then choose Convert and download the resulting .pmd.

Convert vector formats only when supported by the browser path and inspect the result. Vector objects will be flattened. Start a Studio project if you need to preserve independently editable new shapes/text before export.

## 4. Word to PMD

Open Word to PMD and use Try Sample File or choose DOC/DOCX.

![Actual installed Word sample conversion preview](../screenshots/word-tool.png)

1. Select rendered pages for export.
2. Review font shaping, tables, photos and pagination in the preview. Legacy DOC rendering can differ from Microsoft Word; if it does not look correct, export a PDF using the original application instead.
3. Choose placement, then use the Convert action to export the selected pages. Download PMDs or ZIP.

For Hindi fonts, see [Hindi troubleshooting](https://pmdconverter.app/tutorials/kruti-dev-devlys-unicode-mangal-pagemaker-font-fix/). The CLI `pmd-converter word` launches this browser tool; native Node/Python PDF/image APIs do not implement Word conversion.

## 5. Create a new Studio design (desktop)

Choose a blank page size, set publication type and dimensions, and Create. Alternatively choose an editable starter edition from the gallery, including Editorial. This example creates a new sample title on a blank page.

![Actual installed Studio desktop view with numbered control pointers](../screenshots/studio-desktop.png)

1. Click Text to add editable text; enter it on the canvas or use text Properties.
2. Use Quick actions for the current selection/page/workspace.
3. Use Pages & layers to select and organize objects and pages. Each layer can be locked/unlocked or hidden/shown. Select multiple objects for batch arrange, align and distribute actions.
4. Use the selected text's font family in Properties, or the local font import feature for a compatible file. Other object types show relevant controls such as photo crop, colors or stroke.
5. Choose Export PMD to preview the printed artwork and download a PMD/ZIP; keep an editable backup for subsequent edits.

Desktop right-click opens Quick actions on a canvas, layer or page. The action menu depends on the selected target. For example, right-click a text layer:

![Actual layer context menu, desktop](../screenshots/studio-quick-actions.png)

1. Close the contextual menu with × or Escape when finished.
2. Choose supported actions for the current layer, for example edit text, copy/cut, duplicate, lock/hide, order, or delete. The menu also includes insertion, page and workspace actions; unavailable actions are disabled.

Use the [complete illustrated desktop guide](https://pmdconverter.app/tutorials/design-studio-desktop/), [edit and arrange](https://pmdconverter.app/tutorials/design-studio-edit-and-arrange/) and [crop](https://pmdconverter.app/tutorials/design-studio-photo-crop/) to learn individual controls rather than relying on one screenshot.

## 6. Studio on a narrow touch viewport

The installed local Studio retains the phone-specific workspace model. Use the same loopback URL in the phone browser when running Termux, or the official site if you do not need to install software.

![Actual installed Studio in a narrow touch viewport with numbered pointers](../screenshots/studio-mobile.png)

1. **Canvas**: choose this view to edit the page itself.
2. **Pages & layers**: choose a page/layer, lock/hide, or select multiple for batch work.
3. **Properties**: choose the selected object's specific controls.
4. **Quick actions**: access contextual commands without a desktop right-click.
5. **Export PMD**: check the preview and output options, then download. Keep a backup to continue editing.

The design tool strip scrolls sideways. On phone, choose the wanted layer in Pages & layers before opening Quick actions. The menu is the touch equivalent of desktop contextual actions.

![Actual local phone Quick actions menu](../screenshots/studio-phone-quick-actions.png)

1. Close the menu with × to return to the workspace.
2. Scroll the available contextual actions and choose the desired command; unavailable commands remain disabled.

See the [complete illustrated phone guide](https://pmdconverter.app/tutorials/design-studio-phone/) for phone panels, crop, exact positioning and editing. This verifies a real browser touch viewport, not a fresh physical Android/Termux test.

## 7. Save, transfer and export

The project autosaves in that browser and origin. Keep the same localhost port, or use Download Project Backup to save an editable JSON project. Import the backup on the receiving origin/device. The installed runtime works locally after setup; the public hosted PWA verifies the online engine separately. Use Preview and Export PMD, choose a valid page range or custom filename if needed, and confirm the download. See [save, backup and export](https://pmdconverter.app/tutorials/design-studio-save-and-export/).

Studio makes new layouts only and does not import or edit existing .pmd files. The output retains the rendered page image; source text/photos/shapes remain editable in the Studio backup rather than the exported PMD.

[Official PMD Converter](https://pmdconverter.app/) · [CLI workflow](cli.md) · [Termux](../termux.md) · [Verification](../verification.md)
