/** Maximum 4D Manhattan distance linking two spacetime points into one constellation. */
export const CONSTELLATION_MAX_DIST = 3;

/** Default maximum number of trace frames emitted for interactive visualization. */
export const DEFAULT_MAX_TRACE_STEPS = 48;

/** Immutable 4D integer coordinate parsed from a line of puzzle input. */
export interface Point4D {
  readonly index: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly t: number;
}

/** Undirected spanning-forest edge recorded when two constellations merge. */
export interface MergeEdge {
  readonly from: number;
  readonly to: number;
  readonly dist: number;
}

/** Final clustering result across all 4D points. */
export interface ConstellationResult {
  readonly count: number;
  readonly componentIds: readonly number[];
  readonly edges: readonly MergeEdge[];
  readonly largestSize: number;
}

/** Single snapshot of incremental constellation clustering for playback. */
export interface ConstellationTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly points: readonly Point4D[];
  readonly edges: readonly MergeEdge[];
  readonly componentIds: readonly number[];
  readonly constellationCount: number;
  readonly lastMergedEdge: MergeEdge | null;
  readonly summary: string;
}
