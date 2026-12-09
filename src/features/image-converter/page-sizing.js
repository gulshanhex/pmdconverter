import { computePageGeometry } from '../../lib/pmd/geometry.js';
import { SLUG_TO_FILE } from '../converter/template-slugs.js';

function findTwipsInSizes(pagePreset, sizesMap) {
  if (!sizesMap) return null;
  const targetFile = SLUG_TO_FILE.get(pagePreset) || pagePreset;
  for (const [key, file] of Object.entries(sizesMap)) {
    if (file === targetFile) {
      return key.split(',').map(Number);
    }
  }
  return null;
}

/** Computes target PageMaker page geometry in twips for an image given paper preset and DPI settings. */
export function resolveImageTargetGeometry(imgWidth, imgHeight, opts = {}, sizesMap = null) {
  const { pagePreset = 'auto', dpiPreset = 'auto', autoFitOversized = true, presetTwips = null } = opts;

  if (presetTwips || pagePreset !== 'auto') {
    const dims = presetTwips || findTwipsInSizes(pagePreset, sizesMap);
    if (dims) {
      const [baseW, baseH] = dims;
      const isImgLandscape = imgWidth > imgHeight;
      const isTplLandscape = baseW > baseH;
      const swap = !presetTwips && isImgLandscape !== isTplLandscape;
      const twW = swap ? baseH : baseW;
      const twH = swap ? baseW : baseH;
      return computePageGeometry({ width: twW / 20, height: twH / 20 }, autoFitOversized);
    }
  }

  const baseDpi = dpiPreset === 'auto' ? 150 : Number(dpiPreset) || 150;
  const ptW = (imgWidth * 72) / baseDpi;
  const ptH = (imgHeight * 72) / baseDpi;
  return computePageGeometry({ width: ptW, height: ptH }, autoFitOversized);
}
