/** Default frame cap for teleportation trace animations. */
export const DEFAULT_MAX_TRACE_STEPS = 48;

/** Supported solver and visualizer operating modes for Day 23. */
export type TeleportationMode = 'strongest-range' | 'optimal-point';

/** Immutable integer 3D coordinate. */
export interface Point3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Parsed nanobot emitter with 0-based input index and L1 signal radius. */
export interface Nanobot extends Point3D {
  readonly index: number;
  readonly r: number;
}

/** Axis-aligned power-of-two cube `[minA, minA + size - 1]` along each axis. */
export interface Box3D {
  readonly minX: number;
  readonly minY: number;
  readonly minZ: number;
  readonly size: number;
}

/** Part 1 result summarizing the strongest nanobot and all bots within its L1 range. */
export interface StrongestRangeResult {
  readonly strongest: Nanobot;
  readonly inRangeCount: number;
  readonly inRangeIndices: readonly number[];
}

/** Part 2 result summarizing the optimal teleportation coordinate and search work. */
export interface OptimalPointResult {
  readonly point: Point3D;
  readonly inRangeCount: number;
  readonly originDist: number;
  readonly boxesPopped: number;
}

/** Single snapshot emitted during Part 1 or Part 2 trace generation. */
export interface TeleportationTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: TeleportationMode;
  readonly bots: readonly Nanobot[];
  readonly strongest: Nanobot | null;
  readonly activeIndices: readonly number[];
  readonly currentRadius: number | null;
  readonly focusBox: Box3D | null;
  readonly optimalPoint: Point3D | null;
  readonly inRangeCount: number;
  readonly originDist: number | null;
  readonly summary: string;
}
