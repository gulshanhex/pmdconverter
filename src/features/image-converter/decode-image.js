/** Decodes a File, Blob, ArrayBuffer, or Uint8Array image for browser canvas drawing. */
export async function decodeImageSource(input, mimeType = '') {
  let blob;
  if (input instanceof Blob) {
    blob = input;
  } else if (input instanceof Uint8Array) {
    blob = new Blob([input], { type: mimeType || 'application/octet-stream' });
  } else if (input instanceof ArrayBuffer) {
    blob = new Blob([input], { type: mimeType || 'application/octet-stream' });
  } else {
    throw new TypeError('Expected a File, Blob, ArrayBuffer, or Uint8Array image input.');
  }

  if (typeof createImageBitmap === 'function' && blob.type !== 'image/svg+xml') {
    try {
      const bitmap = await createImageBitmap(blob);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw(ctx, dx, dy, dw, dh) {
          ctx.drawImage(bitmap, dx, dy, dw, dh);
        },
        close() {
          bitmap.close?.();
        },
      };
    } catch {
      // Fall back to HTMLImageElement for formats like SVG or browser-specific codecs
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode this image file in the browser.'));
      el.src = objectUrl;
    });
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      throw new Error('Image has invalid zero dimensions.');
    }
    return {
      width,
      height,
      draw(ctx, dx, dy, dw, dh) {
        ctx.drawImage(img, dx, dy, dw, dh);
      },
      close() {
        URL.revokeObjectURL(objectUrl);
      },
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}
