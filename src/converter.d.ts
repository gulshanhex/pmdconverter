export type PlacementMode = 'margins' | 'uniform' | 'full' | 'template';
export type DpiPreset = 'auto' | '150' | '120' | '96' | '72' | number;

export interface OpenPdfOptions {
  password?: string;
  pdfjsPath?: string;
  templatesPath?: string;
}

export interface ConvertSettings {
  placementMode?: PlacementMode;
  dpiPreset?: DpiPreset;
  jpegQuality?: number;
  useBlankTemplates?: boolean;
  autoFitOversized?: boolean;
  includeAnnotations?: boolean;
  templatesPath?: string;
}

export interface ConvertResult {
  bytes: Uint8Array;
  width: number;
  height: number;
  dpi: number;
  pixelsWide: number;
  pixelsHigh: number;
  blank: boolean;
  scaled: boolean;
  modeLabel: string;
}

export interface PdfConverterDocument {
  readonly pageCount: number;
  convertPage(pageNumber: number, settings?: ConvertSettings, onStage?: (stage: string) => void): Promise<ConvertResult>;
  close(): Promise<void>;
}

export interface ZipEntry {
  filename: string;
  bytes: Uint8Array;
}

export function openPdf(input: File | Blob | ArrayBuffer | Uint8Array, options?: OpenPdfOptions): Promise<PdfConverterDocument>;
export function buildZip(entries: ZipEntry[]): Blob;

export interface ConvertImageSettings {
  pagePreset?: string;
  /** Exact output page size in twips; used by document editors. */
  presetTwips?: [number, number];
  placementMode?: PlacementMode;
  dpiPreset?: DpiPreset;
  jpegQuality?: number;
  autoFitOversized?: boolean;
  templatesPath?: string;
  mimeType?: string;
}

export function convertImageToPmd(
  input: File | Blob | ArrayBuffer | Uint8Array,
  settings?: ConvertImageSettings,
  onStage?: (stage: string) => void
): Promise<ConvertResult>;
