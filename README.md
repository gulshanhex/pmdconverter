# PMD Converter

Open-source MIT-licensed JavaScript module and CLI for converting PDFs and images into Adobe PageMaker 7 `.pmd` publications.

This repository contains the reusable conversion engine. The public Astro/PWA website lives separately at [pmdconverter-site](https://github.com/gulshanhex/pmdconverter-site) and is hosted at [pmdconverter.app](https://pmdconverter.app).

## Install

```bash
npm install pmd-converter
```

## Browser API

```js
import { openPdf, convertImageToPmd } from 'pmd-converter';

const pdf = await openPdf(file, {
  pdfjsPath: '/assets/pdfjs/',
  templatesPath: '/assets/templates/'
});

try {
  const result = await pdf.convertPage(1);
  const blob = new Blob([result.bytes], { type: 'application/octet-stream' });
} finally {
  await pdf.close();
}
```

The package also exports `convertImageToPmd`, `buildZip`, TypeScript declarations, and low-level subpaths for the PMD writer, geometry, TIFF/JPEG encoders, and ZIP builder.

## CLI

```bash
npm install -g pmd-converter
pmd-converter input.png --output output.pmd --dpi 150 --quality 92
```

The CLI currently converts raster images. PDF conversion is available through the browser API and the web application.

## Static assets

Browser PDF conversion requires `public/assets/pdfjs/` and `public/assets/templates/` to be served from the same origin over HTTPS or localhost. The site repository copies these directories into its static public output during its build.

## Development

```bash
npm ci
npm run check
npm run cli -- --help
```

## Related projects

- Live web app: https://pmdconverter.app
- Web app source: https://github.com/gulshanhex/pmdconverter-site
- Browser module guide: https://pmdconverter.app/tutorials/browser-module/

## License

MIT. See [LICENSE](./LICENSE) and [THIRD_PARTY.md](./THIRD_PARTY.md).
