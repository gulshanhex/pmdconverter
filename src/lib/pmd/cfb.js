const SECTOR = 512;
const END_OF_CHAIN = 0xfffffffe;

const dataView = bytes => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const alignTo = (size, n) => Math.ceil(size / n) * n;

class PublicationTooLarge extends Error {}

function openTemplate(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 1024 || bytes.length > 100_000_000) throw new Error("Invalid PMD template size.");
  const header = dataView(bytes);
  if (header.getUint16(30, true) !== 9 || header.getUint32(44, true) > 109) throw new Error("Unsupported PMD container layout.");
  const block = id => bytes.subarray((id + 1) * SECTOR, (id + 2) * SECTOR);
  const fat = [];
  for (let i = 0; i < header.getUint32(44, true); i++) {
    const table = dataView(block(header.getUint32(76 + i * 4, true)));
    for (let j = 0; j < SECTOR; j += 4) fat.push(table.getUint32(j, true));
  }
  const directory = block(header.getUint32(48, true));
  const entry = dataView(directory);
  const length = entry.getUint32(248, true);
  if (!length || length > bytes.length) throw new Error("Invalid PMD stream size.");
  const payload = new Uint8Array(length);
  let id = entry.getUint32(244, true);
  for (let pos = 0; pos < payload.length; pos += SECTOR) {
    if (id >= fat.length || block(id).length !== SECTOR) {
      throw new Error("Invalid PMD template.");
    }
    payload.set(block(id).subarray(0, payload.length - pos), pos);
    id = fat[id];
  }
  if (id !== END_OF_CHAIN) throw new Error("Invalid PMD stream size.");
  return { header: bytes.slice(0, SECTOR), directory: directory.slice(), payload };
}

function savePublication(template, payload) {
  const blocks = Math.ceil(payload.length / SECTOR);
  const fatCount = Math.ceil((blocks + 1) / 127);
  if (fatCount > 109) {
    throw new PublicationTooLarge("The rendered page exceeds the PMD stream capacity.");
  }
  const first = fatCount + 1;
  const file = new Uint8Array((1 + first + blocks) * SECTOR);
  const data = dataView(file);
  file.set(template.header);
  data.setUint32(44, fatCount, true);
  data.setUint32(48, 0, true);
  for (let i = 0; i < 109; i++) {
    data.setUint32(76 + 4 * i, i < fatCount ? i + 1 : 0xffffffff, true);
  }
  file.set(template.directory, SECTOR);
  data.setUint32(SECTOR + 244, first, true);
  data.setUint32(SECTOR + 248, payload.length, true);
  file.fill(255, 2 * SECTOR, (1 + first) * SECTOR);
  for (let i = 0; i < first + blocks; i++) {
    let next = i + 1;
    if (i === 0 || i === first + blocks - 1) next = END_OF_CHAIN;
    else if (i < first) next = 0xfffffffd;
    data.setUint32(2 * SECTOR + i * 4, next, true);
  }
  file.set(payload, (first + 1) * SECTOR);
  return file;
}

function commitPublication(bytes) {
  const stream = dataView(bytes);
  for (const [offset, value] of [[8, 1], [16, 4], [64, 1], [72, 0]]) {
    stream.setUint16(offset, value, true);
  }
}

function blankPublication(templateBytes) {
  const template = openTemplate(templateBytes);
  commitPublication(template.payload);
  return savePublication(template, template.payload);
}

export { openTemplate, savePublication, commitPublication, blankPublication, PublicationTooLarge, dataView, alignTo, SECTOR };
