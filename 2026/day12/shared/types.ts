export const SIDE_N = 0;
export const SIDE_S = 1;
export const SIDE_W = 2;
export const SIDE_E = 3;

export type PortalSide = 0 | 1 | 2 | 3;

export const ALL_SIDES: readonly PortalSide[] = Object.freeze([
  SIDE_N,
  SIDE_S,
  SIDE_W,
  SIDE_E,
]);

export const OPPOSITE_SIDE: readonly PortalSide[] = Object.freeze([
  SIDE_S,
  SIDE_N,
  SIDE_E,
  SIDE_W,
]);

export const SIDE_DR: readonly number[] = Object.freeze([-1, 1, 0, 0]);
export const SIDE_DC: readonly number[] = Object.freeze([0, 0, -1, 1]);

/** Symmetric 4x4 portal shortest-distance matrix indexed by `a * 4 + b`. */
export type PortalDistances = readonly (bigint | null)[];

export interface RoomSpec {
  readonly name: string;
  readonly recursiveGrid: readonly string[];
  readonly mundaneGrid: readonly string[];
}

export interface WorkshopBlueprint {
  readonly rooms: Readonly<Record<string, RoomSpec>>;
  readonly roomOrder: readonly string[];
  readonly recursiveSize: number;
  readonly mundaneSize: number;
  readonly doorCol: number;
  readonly doorRow: number;
}

export interface PathSegment {
  readonly row: number;
  readonly col: number;
  readonly entrySide: PortalSide;
  readonly exitSide: PortalSide;
  readonly cost: bigint;
}

export interface WorkshopTraceFrame {
  readonly expansion: number;
  readonly totalExpansions: number;
  readonly mapDimension: bigint;
  readonly distance: bigint;
  readonly gridSize: number;
  readonly roomNames: readonly string[];
  readonly activeMasks: readonly number[];
  readonly pathSegments: readonly PathSegment[];
}

export interface WorkshopQueryPolicy {
  readonly rootRoom: string;
  readonly expansions: number;
  readonly entrySide: PortalSide;
  readonly exitSide: PortalSide;
}
