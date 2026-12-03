export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface VisitedCell {
  readonly x: number;
  readonly y: number;
  readonly dist: number;
}

export interface MazeBounds {
  readonly maxX: number;
  readonly maxY: number;
}

export interface MazeTraceFrame {
  readonly step: number;
  readonly totalWaves: number;
  readonly depth: number;
  readonly frontierCount: number;
  readonly visitedCount: number;
  readonly bounds: MazeBounds;
  readonly favoriteNumber: number;
  readonly target: Point | null;
  readonly path: readonly Point[];
  readonly visitedAtOrBeforeDepth: readonly VisitedCell[];
}

export interface MazeExploration {
  readonly answer: number;
  readonly target: Point | null;
  readonly path: readonly Point[];
  readonly waves: readonly (readonly VisitedCell[])[];
  readonly maxX: number;
  readonly maxY: number;
}

export type MazePolicyMode = 'shortest-path' | 'reachable-within';

export interface CubicleMazePolicy {
  readonly mode: MazePolicyMode;
  readonly label: string;
  explore(favoriteNumber: number): MazeExploration;
}

export const DEFAULT_MAX_TRACE_STEPS = 500;

export const START_POINT: Point = Object.freeze({ x: 1, y: 1 });
