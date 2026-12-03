export const DEFAULT_MAX_TRACE_STEPS = 48;

export type SpiralMode = 'manhattan-distance' | 'stress-test';

export interface SpiralPoint {
  readonly x: number;
  readonly y: number;
}

export interface SpiralCell extends SpiralPoint {
  readonly index: number;
  readonly value: number;
}

export interface SpiralTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: SpiralMode;
  readonly target: number;
  readonly ring: number;
  readonly activeCell: SpiralCell;
  readonly cells: readonly SpiralCell[];
  readonly manhattanPath: readonly SpiralPoint[];
  readonly resultValue: number;
  readonly summary: string;
}
