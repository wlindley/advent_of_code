export const GRID_SIZE = 1000;
export const PREVIEW_SIZE = 100;
export const DEFAULT_MAX_TRACE_STEPS = 120;

export type LightAction = 'on' | 'off' | 'toggle';

export interface LightInstruction {
  readonly action: LightAction;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly text: string;
}

export interface LightGridInput {
  readonly instructions: readonly LightInstruction[];
}

export interface LightControlPolicy {
  readonly id: 'binary' | 'brightness';
  readonly label: string;
  readonly metricLabel: string;
  applyRow(grid: Uint16Array, rowOffset: number, x1: number, x2: number, action: LightAction): void;
}

export interface LightGridFrame {
  readonly stepIndex: number;
  readonly instructionIndex: number | null;
  readonly totalInstructions: number;
  readonly currentInstruction: LightInstruction | null;
  readonly totalValue: number;
  readonly maxCellValue: number;
  readonly previewCells: Float32Array;
  readonly previewSize: number;
  readonly gridSize: number;
}
