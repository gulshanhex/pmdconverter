/** Browser-local PageMaker import and export. No remote conversion service. */
import { parseGeneratedPmd } from './generated-pmd.js';
export { exportReverse } from './export-reverse.js';

const MAX_INPUT_BYTES = 64 * 1024 * 1024;
export async function parsePmd(input) {
  let bytes;
  if (input instanceof Blob) {
    if (input.size > MAX_INPUT_BYTES) throw Error('Publication exceeds the 64 MB input limit.');
    bytes = new Uint8Array(await input.arrayBuffer());
  } else if (input instanceof Uint8Array) bytes = input;
  else if (input instanceof ArrayBuffer) bytes = new Uint8Array(input);
  else throw TypeError('Choose a PageMaker file or pass Uint8Array bytes.');
  if (bytes.length < 32 || bytes.length > MAX_INPUT_BYTES) throw Error('Publication is empty, truncated or exceeds the 64 MB input limit.');
  try {
    const doc = await parseGeneratedPmd(bytes);
    return {...doc,source:'generated'};
  } catch(error) {
    if(error?.code !== 'UNSUPPORTED_GENERATED_PMD') throw error;
  }
  const {parseNativePmd} = await import('./native-pmd.js');
  const doc = await parseNativePmd(bytes);
  return {...doc,source:'native'};
}
