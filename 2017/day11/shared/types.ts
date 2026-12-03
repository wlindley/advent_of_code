export const DEFAULT_MAX_TRACE_STEPS = 48;

export type HexDirection = 'n' | 'ne' | 'se' | 's' | 'sw' | 'nw';

export type HexMode = 'final-distance' | 'furthest-distance';

export interface HexCoord {
  readonly q: number;
  readonly r: number;
}

export interface HexWalkResult {
  readonly finalPos: HexCoord;
  readonly finalDistance: number;
  readonly furthestPos: HexCoord;
  readonly maxDistance: number;
  readonly stepCount: number;
}

export interface HexTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: HexMode;
  readonly executedSteps: number;
  readonly totalMoves: number;
  readonly position: HexCoord;
  readonly distance: number;
  readonly furthestPos: HexCoord;
  readonly maxDistance: number;
  readonly trail: readonly HexCoord[];
  readonly summary: string;
}
