# Developer guide

The JavaScript writer and native Python writer build OLE2/CFB publications with embedded JPEG artwork and TIFF preview using the same geometry and template assets. Browser/Node APIs use PDF.js; native Python uses PDFium and Pillow. The companion site owns Word rendering, UI, Studio and PWA policy.

```sh
npm ci
npm run check
npm run doctor
```

See [Python README](https://github.com/gulshanhex/pmdconverter/blob/main/python/README.md) for wheel tests, and [verification](https://github.com/gulshanhex/pmdconverter/blob/main/docs/verification.md) for platform evidence and limitations.

To refresh the local workspace, build the companion site, then run `npm run bundle:web -- ../pmdconverter-site/dist`. Test the packaged installation before publishing. Commit/push the engine first, pin the site's package and lock to its exact SHA, run clean site checks, then publish versioned releases. Never move earlier tags. Check GitHub CI and automatic Cloudflare deployment against the pushed site commit.

[Architecture](https://github.com/gulshanhex/pmdconverter/blob/main/docs/architecture.md) · [Contributing](https://github.com/gulshanhex/pmdconverter/blob/main/CONTRIBUTING.md) · [Site developers](https://github.com/gulshanhex/pmdconverter-site/wiki/Developer-guide)

## Integration and platform evidence

The [JavaScript tutorial](https://github.com/gulshanhex/pmdconverter/blob/main/docs/tutorials/javascript.md) covers both Node and browser module imports. Native Python has separate metadata, dependencies and versioning. Test the actual packaged tarball/wheel before publishing on GitHub; no npm/PyPI registry publication is implied.

## Public crawler policy and AI documentation

[robots.txt](https://pmdconverter.app/robots.txt) explicitly allows documented Google/OpenAI/Claude/Mistral/Meta crawlers and allows other agents through the wildcard group. Private draft/verification query exclusions remain. Crawl permission does not prove indexing or citation. [llms.txt](https://pmdconverter.app/llms.txt) links to the full [llms.md guide](https://pmdconverter.app/llms.md): tool selection, workflows, Studio authoring, APIs, CLI/native Python, FAQs and template dimensions. The Node package bundles the site snapshot; see Releases for the latest downloadable version. Native Python remains independent version 1.3.0.

[Official site](https://pmdconverter.app/) · [Browser tutorials](https://pmdconverter.app/tutorials/)

## Release packaging and current site pin

The v1.4.1 packaging verifies Node and native Python tests; builds the website from its recorded, exact v1.4.0 source commit; bundles the static app and packages the Node tarball and independent Python 1.3.0 wheel/source distribution. GitHub Releases supply checksums, not registry publication. The Wiki is updated separately from tracked source documentation and its history is not rewritten.
