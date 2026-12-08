const DEFAULT_TEMPLATE_ROOT = "/assets/templates/";
const integrityPromises = new Map();
const blankSizesPromises = new Map();
const templateCache = new Map();

function normalizeRoot(templatesPath = DEFAULT_TEMPLATE_ROOT) {
  return templatesPath.endsWith("/") ? templatesPath : `${templatesPath}/`;
}

async function sha256Hex(bytes) {
  if (!globalThis.crypto?.subtle) return null;
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

async function getIntegrityManifest(root) {
  if (!integrityPromises.has(root)) {
    const promise = (async () => {
      const res = await fetch(`${root}integrity.json`);
      if (!res.ok) {
        throw new Error(`Could not load template integrity manifest (HTTP ${res.status}). Retry conversion.`);
      }
      const data = await res.json();
      if (!data || typeof data !== "object") {
        throw new Error("Template integrity manifest is invalid. Retry conversion.");
      }
      return data;
    })().catch(err => {
      integrityPromises.delete(root);
      throw err;
    });
    integrityPromises.set(root, promise);
  }
  return integrityPromises.get(root);
}

async function fetchVerifiedAsset(name, root) {
  if (!/^[a-z0-9._-]+$/i.test(name) || name.includes("..")) {
    throw new Error(`Invalid template asset name: ${name}`);
  }
  const manifest = await getIntegrityManifest(root);
  const expected = manifest[name];
  if (!expected || typeof expected.bytes !== "number" || typeof expected.sha256 !== "string") {
    throw new Error(`Missing integrity metadata for template asset "${name}".`);
  }

  const res = await fetch(`${root}${name}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch template asset "${name}" (HTTP ${res.status}). Check your connection and retry.`);
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length !== expected.bytes) {
    throw new Error(`Template asset "${name}" was incomplete (${bytes.length} of ${expected.bytes} bytes). Retry conversion.`);
  }
  const digest = await sha256Hex(bytes);
  if (digest && digest !== expected.sha256) {
    throw new Error(`Template asset "${name}" failed checksum verification. Retry conversion.`);
  }
  return bytes;
}

export async function blankSizes(templatesPath = DEFAULT_TEMPLATE_ROOT) {
  const root = normalizeRoot(templatesPath);
  if (!blankSizesPromises.has(root)) {
    const promise = (async () => {
      const bytes = await fetchVerifiedAsset("blank-sizes.json", root);
      return JSON.parse(new TextDecoder().decode(bytes));
    })().catch(err => {
      blankSizesPromises.delete(root);
      throw err;
    });
    blankSizesPromises.set(root, promise);
  }
  return blankSizesPromises.get(root);
}

export async function templateBytes(name, templatesPath = DEFAULT_TEMPLATE_ROOT) {
  const root = normalizeRoot(templatesPath);
  const cacheKey = `${root}:${name}`;
  if (!templateCache.has(cacheKey)) {
    const promise = fetchVerifiedAsset(name, root).catch(err => {
      templateCache.delete(cacheKey);
      throw err;
    });
    templateCache.set(cacheKey, promise);
  }
  const cached = await templateCache.get(cacheKey);
  return cached.slice();
}
