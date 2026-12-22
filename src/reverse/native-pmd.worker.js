import createParser from './native-assets/pagemaker.mjs';

self.onmessage = async ({data}) => {
  try {
    const wasm = await createParser({
      locateFile: name => name.endsWith('.wasm') ? new URL('./native-assets/pagemaker.wasm', import.meta.url).href : name
    });
    const bytes = new Uint8Array(data);
    const pointer = wasm._malloc(bytes.length);
    if (!pointer) throw Error('Publication exceeds the available parser memory.');
    wasm.HEAPU8.set(bytes,pointer);
    let count;
    try { count = wasm._parse_native(pointer,bytes.length); }
    finally { wasm._free(pointer); }
    if (!count) throw Error('The native parser could not read this PageMaker publication. It may be damaged, unsupported, or protected.');
    const pages = [];
    for (let i=0;i<count;i++) pages.push(wasm.UTF8ToString(wasm._page_data(i),32*1024*1024));
    self.postMessage({pages});
  } catch (error) {
    self.postMessage({error: error?.message || 'PageMaker parsing failed.'});
  }
};
