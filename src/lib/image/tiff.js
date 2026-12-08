
function encodeTiff({ width, height, data }, dpi) {
  const rows = Math.max(1, Math.floor(65536 / (width * 3)));
  const strips = [];
  for (let y = 0; y < height; y += rows) {
    const first = y * width * 4;
    const last = Math.min(y + rows, height) * width * 4;
    const strip = new Uint8Array(((last - first) / 4) * 3);
    for (let source = first, dest = 0; source < last; source += 4) {
      strip[dest++] = data[source];
      strip[dest++] = data[source + 1];
      strip[dest++] = data[source + 2];
    }
    strips.push(strip);
  }
  const tags = 13;
  const pixelData = 8;
  const ifd = (strips.reduce((sum, strip) => sum + strip.length, pixelData) + 1) & ~1;
  const bitsOffset = ifd + 2 + 12 * tags + 4;
  const resolutionOffset = bitsOffset + 6;
  const offsets = resolutionOffset + 16;
  const counts = offsets + 4 * strips.length;
  const total = counts + 4 * strips.length;
  const bytes = new Uint8Array(total);
  const dv = new DataView(bytes.buffer);
  const short = (p, n) => dv.setUint16(p, n, true);
  const long = (p, n) => dv.setUint32(p, n, true);

  short(0, 0x4949);
  short(2, 42);
  long(4, ifd);
  short(ifd, tags);

  let entry = ifd + 2;
  function tag(id, type, n, value) {
    short(entry, id);
    short(entry + 2, type);
    long(entry + 4, n);
    long(entry + 8, value);
    entry += 12;
  }

  tag(256, 3, 1, width);
  tag(257, 3, 1, height);
  tag(258, 3, 3, bitsOffset);
  tag(259, 3, 1, 1);
  tag(262, 3, 1, 2);
  tag(273, 4, strips.length, strips.length === 1 ? pixelData : offsets);
  tag(277, 3, 1, 3);
  tag(278, 3, 1, rows);
  tag(279, 4, strips.length, strips.length === 1 ? strips[0].length : counts);
  tag(282, 5, 1, resolutionOffset);
  tag(283, 5, 1, resolutionOffset + 8);
  tag(284, 3, 1, 1);
  tag(296, 3, 1, 2);

  for (let i = 0; i < 3; i++) short(bitsOffset + i * 2, 8);
  for (const pos of [resolutionOffset, resolutionOffset + 8]) {
    long(pos, dpi);
    long(pos + 4, 1);
  }

  let pos = pixelData;
  strips.forEach((strip, i) => {
    long(offsets + i * 4, pos);
    long(counts + i * 4, strip.length);
    bytes.set(strip, pos);
    pos += strip.length;
  });
  return bytes;
}

export { encodeTiff };
