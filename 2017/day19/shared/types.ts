export const DEFAULT_MAX_TRACE_STEPS = 48;

export type TubeMode = 'letters' | 'steps';

export type TubeDir = 'up' | 'down' | 'left' | 'right';

export interface TubePoint {
  readonly row: number;
  readonly col: number;
}

export interface TubeDiagram {
  readonly rows: number;
  readonly cols: number;
  readonly grid: readonly string[];
  readonly startCol: number;
}

export interface TubeWalkResult {
  readonly letters: string;
  readonly totalSteps: number;
  readonly path: readonly TubePoint[];
}

export interface TubeTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: TubeMode;
  readonly diagram: TubeDiagram;
  readonly pathIndex: number;
  readonly visitedPath: readonly TubePoint[];
  readonly currentPos: TubePoint;
  readonly direction: TubeDir;
  readonly lettersSoFar: string;
  readonly stepsSoFar: number;
  readonly summary: string;
}
