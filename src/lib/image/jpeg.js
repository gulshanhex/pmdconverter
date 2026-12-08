
async function jpegBytes(canvas, dpi, quality) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
  if (!blob || blob.type !== "image/jpeg") {
    throw new Error("The browser could not encode the rendered page as JPEG.");
  }
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw new Error("The browser produced an invalid JPEG header.");
  }

  const parts = [bytes.subarray(0, 2)];
  let jfifPatched = false;
  let offset = 2;

  while (offset < bytes.length - 1) {
    if (bytes[offset] !== 0xff) {
      offset++;
      continue;
    }
    while (offset + 1 < bytes.length && bytes[offset + 1] === 0xff) {
      offset++;
    }
    if (offset + 1 >= bytes.length) break;

    const marker = bytes[offset + 1];
    if (marker === 0xda) {
      if (!jfifPatched) {
        parts.push(makeJfifApp0(dpi));
      }
      parts.push(bytes.subarray(offset));
      return new Uint8Array(await new Blob(parts).arrayBuffer());
    }

    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      parts.push(bytes.subarray(offset, offset + 2));
      offset += 2;
      continue;
    }

    if (offset + 4 > bytes.length) break;
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    const segmentEnd = offset + 2 + length;
    if (length < 2 || segmentEnd > bytes.length) break;

    const part = bytes.subarray(offset, segmentEnd);
    if (
      marker === 0xe0 &&
      part.length >= 18 &&
      part[4] === 0x4a && part[5] === 0x46 && part[6] === 0x49 && part[7] === 0x46 && part[8] === 0x00
    ) {
      const patched = part.slice();
      patched[11] = 1;
      const view = new DataView(patched.buffer, patched.byteOffset, patched.byteLength);
      view.setUint16(12, dpi);
      view.setUint16(14, dpi);
      parts.push(patched);
      jfifPatched = true;
    } else if (marker !== 0xe2) {
      parts.push(part);
    }
    offset = segmentEnd;
  }

  throw new Error("The browser produced an incomplete JPEG stream.");
}

function makeJfifApp0(dpi) {
  const app0 = new Uint8Array(18);
  app0.set([0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01], 0);
  const view = new DataView(app0.buffer);
  view.setUint16(12, dpi);
  view.setUint16(14, dpi);
  return app0;
}

export { jpegBytes };
