import type { ConvertSettings, ConvertImageSettings, ConvertResult, PdfConverterDocument } from './converter.js';
export function openPdfNode(input: string | Uint8Array, options?: {password?: string}): Promise<PdfConverterDocument>;
export function convertImageNode(input: string | Uint8Array, options?: ConvertImageSettings, onStage?: (stage: string) => void): Promise<ConvertResult>;
export function listTemplates(): Array<{slug: string; name: string; file: string; width: number; height: number; widthMm: number; heightMm: number}>;
export function getBlankTemplate(slug: string): Promise<Uint8Array>;
export function inspectPmd(input: string | Uint8Array): Promise<{bytes:number; width:number; height:number; widthMm:number; heightMm:number; orientation:string; note:string}>;
export function validateSettings(options?: ConvertSettings & ConvertImageSettings): ConvertSettings & ConvertImageSettings;
