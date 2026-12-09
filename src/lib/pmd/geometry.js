const MAX_TWIPS_W = 32767;
const MAX_TWIPS_H = 65534;
const MAX_SAFE_PIXELS = 2_180_000;
const MAX_DPI_CAP = 300;
const DEFAULT_MARGIN_TWIPS = 720; // 0.5 inch

function computePageGeometry(pointSize, autoFitOversized) {
  let width = Math.round(pointSize.width * 20);
  let height = Math.round(pointSize.height * 20);
  let fitScale = 1;
  let scaled = false;

  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error("Page has invalid zero dimensions or non-finite dimensions.");
  }

  if (width > MAX_TWIPS_W || height > MAX_TWIPS_H) {
    if (autoFitOversized) {
      fitScale = Math.min(MAX_TWIPS_W / width, MAX_TWIPS_H / height);
      width = Math.max(1, Math.floor(width * fitScale));
      height = Math.max(1, Math.floor(height * fitScale));
      scaled = true;
    }
  }

  const effectivePtW = width / 20;
  const effectivePtH = height / 20;
  const maxSafeDpi = Math.max(
    36,
    Math.min(MAX_DPI_CAP, Math.floor(72 * Math.sqrt(MAX_SAFE_PIXELS / (effectivePtW * effectivePtH))))
  );

  return { width, height, effectivePtW, effectivePtH, fitScale, scaled, maxSafeDpi };
}

function computePlacementAndMargins(templateBounds, width, height, placementMode) {
  const [refLeft, refTop, refRight, refBottom] = templateBounds.ref;
  const [left, top, right, bottom] = templateBounds.shape;
  const pageTop = -Math.ceil(height / 2);
  const pageBottom = pageTop + height;

  const p = Math.min(0.08, 1080 / Math.max(width, height));
  const propMX = Math.min(Math.max(0, Math.floor((width - 1) / 2)), Math.max(40, Math.round(width * p)));
  const propMY = Math.min(Math.max(0, Math.floor((height - 1) / 2)), Math.max(40, Math.round(height * p)));
  const propMarginBox = [propMX, pageTop + propMY, width - propMX, pageBottom - propMY];

  if (placementMode === "full") {
    return {
      marginBox: [0, pageTop, width, pageBottom],
      imageBox: [0, pageTop, width, pageBottom]
    };
  }

  if (placementMode === "uniform") {
    const m = Math.min(DEFAULT_MARGIN_TWIPS, Math.floor(width * 0.12), Math.floor(height * 0.12));
    const marginBox = [m, pageTop + m, width - m, pageBottom - m];
    const availW = Math.max(1, marginBox[2] - marginBox[0]);
    const availH = Math.max(1, marginBox[3] - marginBox[1]);
    const scale = Math.min(availW / width, availH / height);
    const fitW = Math.max(1, Math.round(width * scale));
    const fitH = Math.max(1, Math.round(height * scale));
    const padX = Math.floor((width - fitW) / 2);
    const padY = Math.floor((height - fitH) / 2);
    return {
      marginBox,
      imageBox: [padX, pageTop + padY, padX + fitW, pageTop + padY + fitH]
    };
  }

  if (placementMode === "template") {
    const box = [
      left - refLeft,
      pageTop + top - refTop,
      width - (refRight - right),
      pageBottom - (refBottom - bottom)
    ];
    if (box[2] > box[0] && box[3] > box[1]) {
      const marginBox = [
        Math.max(0, box[0]),
        Math.max(pageTop, box[1]),
        Math.min(width, box[2]),
        Math.min(pageBottom, box[3])
      ];
      return { marginBox, imageBox: box };
    }
  }

  return {
    marginBox: propMarginBox,
    imageBox: propMarginBox.slice()
  };
}

const twipsToMm = twips => (twips / 1440) * 25.4;
const twipsToIn = twips => twips / 1440;

export { computePlacementAndMargins, computePageGeometry, twipsToMm, twipsToIn, MAX_TWIPS_W, MAX_TWIPS_H };
