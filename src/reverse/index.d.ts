export type ReversePage = { svg: string; widthPt: number; heightPt: number; text?: string };
export type ReverseDocument = { pages: ReversePage[]; warnings: string[]; source?: 'generated' | 'native'; version?: string };
export type ReverseFormat = 'pdf' | 'docx' | 'docx-text' | 'rtf' | 'png' | 'jpg' | 'jpeg' | 'svg' | 'webp' | 'bmp' | 'tif' | 'tiff';
export type ReverseResult = { blob: Blob; filename: string; files?: unknown[] };
export function parsePmd(input: Blob | ArrayBuffer | Uint8Array): Promise<ReverseDocument>;
export function exportReverse(document: ReverseDocument, format: ReverseFormat, options?: {dpi?: number; quality?: number; filename?: string; onProgress?: (progress: unknown) => void }): Promise<ReverseResult>;
