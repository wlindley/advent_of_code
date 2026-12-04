export const DEFAULT_MAX_TRACE_STEPS = 240;

/** Marked point of interest in the air duct grid, indexed in ascending digit order (`'0'` at index 0). */
export interface PoiNode {
  readonly id: number;
  readonly digit: string;
  readonly row: number;
  readonly col: number;
}

/** Immutable parsed air duct grid with flat row-major wall mask and sorted POI list. */
export interface DuctMap {
  readonly rows: number;
  readonly cols: number;
  readonly walls: readonly boolean[];
  readonly pois: readonly PoiNode[];
}

/** Exact shortest-path distance matrix and cell-index paths between every ordered pair of POIs. */
export interface PairwiseDistances {
  readonly distances: readonly (readonly number[])[];
  readonly paths: readonly (readonly (readonly number[])[])[];
}

/** Optimal tour step count, POI visitation order, and stitched cell-index path. */
export interface TourResult {
  readonly totalSteps: number;
  readonly order: readonly number[];
  readonly fullPath: readonly number[];
}

/** Tour completion policy parameterizing Part 1 (open tour) vs Part 2 (return to origin). */
export interface DuctTourPolicy {
  readonly mode: 'open-tour' | 'return-origin';
  readonly label: string;
  readonly returnToOrigin: boolean;
}

/** Trace snapshot emitted at sampled steps along the optimal air duct tour. */
export interface DuctTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly robotCell: number;
  readonly visitedPoiIds: readonly number[];
  readonly activeLegFrom: number;
  readonly activeLegTo: number;
  readonly trailCells: readonly number[];
  readonly tourOrder: readonly number[];
}
