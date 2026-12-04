export const DEFAULT_STEPS = 100;
export const DEFAULT_MAX_TRACE_STEPS = 101;

export interface LightGridSpec {
  readonly width: number;
  readonly height: number;
  readonly initialCells: Uint8Array;
}

export interface CornerPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly cornersStuckOn: boolean;
  apply(padded: Uint8Array, width: number, height: number): void;
}

export interface YardTraceStep {
  readonly stepIndex: number;
  readonly generation: number;
  readonly totalGenerations: number;
  readonly width: number;
  readonly height: number;
  readonly litCount: number;
  readonly births: number;
  readonly deaths: number;
  readonly cells: Uint8Array;
}
