# Verify a PMD before submitting it

A structurally valid PMD is not the same as a file opened successfully in Adobe PageMaker 7. Use the same Windows/PageMaker setup that will receive the file.

1. Download the engine's [sample pack from Releases](https://github.com/gulshanhex/pmdconverter/releases/tag/v1.3.0), or generate a fresh PMD from a small, non-confidential input.
2. Copy the PMD to an empty local folder on Windows, without the original PDF or images. In PageMaker 7 use **File → Open**, not **Place**, and select the PMD.
3. Confirm the page opens, the artwork remains visible without the original assets, and **Document Setup** shows the intended page size. For a front/back design, check both files.
4. Record the exact converter version, Windows/PageMaker version, input type and any error code. Test a fresh export from the build you intend to use; passing a packaged sample does not certify every conversion.

## What you can edit after export

Each PMD page from a conversion or Studio export contains a single flattened artwork image. The text, shapes and photos inside that image are not separate, editable PageMaker objects.

- **In PageMaker:** After the PMD opens successfully, the expected workflow is to select the graphic as one object and move or resize the whole image. Add new text, shapes or images as separate PageMaker objects, on a new layer if you want to keep them separate. Adding a layer does not unlock the original artwork.
The project owner previously confirmed native Adobe PageMaker 7 opening of generated PMDs and all shipped blank templates. Individual new exports and receiver installations still need their own acceptance tests. To test this workflow, select the graphic with the Pointer tool, resize it, add a new text box on a separate layer, then save a copy and reopen it.

## What the project has tested

Mac and Windows CLI conversion, CI, browser downloads and container checks have evidence; Android CLI coverage is from a Termux emulator. Physical Android installation and independent native acceptance of every current build are not claimed. Previous owner-manual native opening is distinct from automated geometry tests. See the [verification record](https://github.com/gulshanhex/pmdconverter/blob/main/docs/verification.md) for exact scope.

[Report an engine issue](https://github.com/gulshanhex/pmdconverter/issues) with a synthetic sample and the exact error; do not attach private documents.

[Official site](https://pmdconverter.app/) · [Browser tutorials](https://pmdconverter.app/tutorials/)
