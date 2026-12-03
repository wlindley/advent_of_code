export const DEFAULT_MAX_TRACE_STEPS = 48;

export type TriangleGroupingMode = 'rows' | 'columns';

export type Triple = readonly [number, number, number];

export interface TriangleCheck {
  readonly index: number;
  readonly sides: Triple;
  readonly sortedSides: Triple;
  readonly isValid: boolean;
  readonly margin: number;
}

export interface TriangleTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: TriangleGroupingMode;
  readonly checkedCount: number;
  readonly totalCandidates: number;
  readonly validSoFar: number;
  readonly current: TriangleCheck;
  readonly summary: string;
}
