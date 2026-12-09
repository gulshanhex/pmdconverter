import { openTemplate, savePublication, commitPublication, dataView, alignTo, SECTOR } from './cfb.js';
import { computePlacementAndMargins, MAX_TWIPS_W, MAX_TWIPS_H } from './geometry.js';

function imagePublication(templateBytes, { width, height, pixelsWide, pixelsHigh, tiff, jpeg, placementMode }) {
  const template = openTemplate(templateBytes);
  const stream = dataView(template.payload);
  const table = stream.getUint32(48, true);
  const count = stream.getUint16(46, true);
  const entries = template.payload.slice(table, table + count * 16);
  const directory = dataView(entries);
  const record = index => directory.getUint32(index * 16 + 4, true);
  const setup = record(0);
  const rec1 = record(1);
  const rec17 = record(17);
  const shape = record(20);
  const metadata = record(23);
  const rect = pos => Array.from({ length: 4 }, (_, i) => stream.getInt16(pos + i * 2, true));

  const pageTop = -Math.ceil(height / 2);
  const pageBottom = pageTop + height;
  const { marginBox, imageBox: box } = computePlacementAndMargins(
    { ref: rect(setup + 62), shape: rect(shape + 6) },
    width,
    height,
    placementMode
  );

  if (![width, height, pixelsWide, pixelsHigh].every(Number.isFinite) || width > MAX_TWIPS_W || height > MAX_TWIPS_H || width <= 0 || height <= 0 || box[2] <= box[0] || box[3] <= box[1]) {
    throw new Error("The page size does not fit the PageMaker coordinate layout.");
  }

  const pieces = [];
  let length = 0;
  function append(bytes) {
    const pos = alignTo(length, 64);
    pieces.push([pos, bytes]);
    length = pos + bytes.length;
    return pos;
  }

  append(template.payload.slice(0, metadata));
  const body = dataView(pieces[0][1]);
  function writeRect(offset, edges) {
    edges.forEach((edge, index) => body.setInt16(offset + index * 2, edge, true));
  }

  const setupFlag = body.getUint8(setup);
  body.setUint8(setup, width > height ? (setupFlag & ~0x04) : (setupFlag | 0x04));

  writeRect(setup + 54, [-width, pageTop, 0, pageBottom]);
  writeRect(setup + 62, [0, pageTop, width, pageBottom]);

  const [mLeft, mTop, mRight, mBottom] = marginBox;
  const spreadMargins = [-mRight, mTop, -mLeft, mBottom, mLeft, mTop, mRight, mBottom];
  writeRect(setup + 2234, spreadMargins);
  body.setInt16(setup + 2324, pageTop, true);

  writeRect(rec1 + 32, [-mRight, -mLeft]);
  writeRect(rec1 + 116, [mLeft, mRight]);
  writeRect(rec1 + 448, spreadMargins);

  writeRect(rec17 + 68, [-mRight, -mLeft]);
  writeRect(rec17 + 152, [mLeft, mRight]);
  writeRect(rec17 + 484, spreadMargins);
  writeRect(rec17 + 576, [-mRight, -mLeft]);
  writeRect(rec17 + 660, [mLeft, mRight]);
  writeRect(rec17 + 992, spreadMargins);

  writeRect(shape + 6, box);
  for (const offset of [36, 44]) {
    body.setUint16(shape + offset, pixelsWide, true);
    body.setUint16(shape + offset + 2, pixelsHigh, true);
  }
  body.setUint32(record(4) + 12, jpeg.length, true);
  commitPublication(pieces[0][1]);

  function putImage(index, bytes, terminate) {
    const chunkMax = 45056;
    const parts = Math.ceil(bytes.length / chunkMax);
    const totalEntries = parts + Number(terminate);
    const chunks = new Uint8Array(totalEntries * 10);
    const desc = dataView(chunks);
    for (let i = 0; i < totalEntries; i++) {
      const part = bytes.subarray(i * chunkMax, (i + 1) * chunkMax);
      desc.setUint8(i * 10 + 1, 14);
      desc.setUint16(i * 10 + 2, part.length, true);
      desc.setUint32(i * 10 + 4, part.length ? append(part) : 0, true);
      desc.setUint16(i * 10 + 8, 65535, true);
    }
    directory.setUint16(index * 16 + 2, totalEntries, true);
    directory.setUint32(index * 16 + 4, append(chunks), true);
  }

  putImage(21, tiff, false);
  putImage(22, jpeg, true);
  const metadataLength = directory.getUint16(23 * 16 + 2, true);
  directory.setUint32(23 * 16 + 4, append(template.payload.slice(metadata, metadata + metadataLength)), true);
  const newTable = append(entries);
  for (const offset of [48, 68]) body.setUint32(offset, newTable, true);
  for (const offset of [22, 26]) body.setUint32(offset, length, true);

  const payload = new Uint8Array(alignTo(length, SECTOR));
  for (const [offset, bytes] of pieces) payload.set(bytes, offset);
  return savePublication(template, payload);
}

export { imagePublication };
