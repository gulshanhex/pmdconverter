
function isWhiteImageData({ data }) {
  for (let pos = 0; pos < data.length; pos += 4) {
    if (data[pos] !== 255 || data[pos + 1] !== 255 || data[pos + 2] !== 255) {
      return false;
    }
  }
  return true;
}

function findBlankTemplateName(sizes, width, height) {
  const exact = sizes[`${width},${height}`];
  if (exact) return exact;
  let bestName = null;
  let bestDiff = Infinity;
  for (const [key, name] of Object.entries(sizes)) {
    const [wStr, hStr] = key.split(",");
    const diff = Math.abs(Number(wStr) - width) + Math.abs(Number(hStr) - height);
    if (Math.abs(Number(wStr) - width) <= 4 && Math.abs(Number(hStr) - height) <= 4 && diff < bestDiff) {
      bestDiff = diff;
      bestName = name;
    }
  }
  return bestName;
}

export { isWhiteImageData, findBlankTemplateName };
