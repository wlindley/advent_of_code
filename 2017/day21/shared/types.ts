export const START_PATTERN = '.#./..#/###';
export const PART1_ITERATIONS = 5;
export const PART2_ITERATIONS = 18;
export const MAX_PREVIEW_GRID_SIZE = 81;
export const DEFAULT_MAX_TRACE_STEPS = 19;

export type FractalMode = 'iter-5' | 'iter-18';

export interface RuleBook {
  readonly rules2: Int32Array;
  readonly rules3: Int32Array;
  readonly ruleCount: number;
}

export interface PixelGrid {
  readonly size: number;
  readonly pixels: Uint8Array;
}

export interface FractalTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: FractalMode;
  readonly iteration: number;
  readonly gridSize: number;
  readonly litPixels: number;
  readonly previewSize: number;
  readonly previewPixels: Uint8Array;
  readonly isCropped: boolean;
  readonly summary: string;
}
