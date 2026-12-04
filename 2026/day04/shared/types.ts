export type BarcodeColor = 'r' | 'o' | 'y' | 'g' | 'b' | 'v';

export type BarcodeSymbol = BarcodeColor | '?';

export const BARCODE_COLORS: readonly BarcodeColor[] = Object.freeze([
  'r',
  'o',
  'y',
  'g',
  'b',
  'v',
]);

export const DEFAULT_FILL_COLOR: BarcodeColor = 'r';

export interface BarcodePeriodResult {
  readonly raw: string;
  readonly minPeriod: number;
  readonly pattern: string;
  readonly repaired: string;
  readonly knownCount: number;
  readonly wildcardCount: number;
}

export interface BarcodeTraceStep {
  readonly stepIndex: number;
  readonly barcodeIndex: number;
  readonly totalBarcodes: number;
  readonly result: BarcodePeriodResult;
  readonly cumulativeInstructions: number;
}

export const DEFAULT_MAX_TRACE_STEPS = 240;

export interface PeriodConflict {
  readonly residue: number;
  readonly firstIndex: number;
  readonly secondIndex: number;
  readonly firstColor: BarcodeColor;
  readonly secondColor: BarcodeColor;
}

export interface PeriodProbeStep {
  readonly stepIndex: number;
  readonly period: number;
  readonly barcodeLength: number;
  readonly knownCount: number;
  readonly valid: boolean;
  readonly conflict: PeriodConflict | null;
  readonly patternPreview: string | null;
}

export const PATTERN_PREVIEW_LIMIT = 48;
