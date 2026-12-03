import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseHexPath } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, type HexCoord, type HexDirection,
  type HexMode, type HexTraceFrame, type HexWalkResult,
} from './types';

/** Axial step deltas on a flat-top hexagonal grid (q = NE/SE axis, r = S axis). */
export const HEX_DELTAS: Readonly<Record<HexDirection, HexCoord>> = Object.freeze({
  n: Object.freeze({ q: 0, r: -1 }),
  ne: Object.freeze({ q: 1, r: -1 }),
  se: Object.freeze({ q: 1, r: 0 }),
  s: Object.freeze({ q: 0, r: 1 }),
  sw: Object.freeze({ q: -1, r: 1 }),
  nw: Object.freeze({ q: -1, r: 0 }),
});

/** Computes exact shortest-path hex-grid distance from the origin using cube-coordinate norm. */
export function hexDistance(pos: HexCoord): number {
  return Math.max(Math.abs(pos.q), Math.abs(pos.r), Math.abs(pos.q + pos.r));
}

function assertNonEmptyPath(dirs: readonly HexDirection[]): void {
  if (dirs.length === 0) throw new Error('Hex path cannot be empty');
}

function advanceHexPos(pos: HexCoord, dir: HexDirection): HexCoord {
  const delta = HEX_DELTAS[dir];
  return Object.freeze({ q: pos.q + delta.q, r: pos.r + delta.r });
}

/** Walks a non-empty hex direction sequence from `(0, 0)` and records final and peak distances. */
export function walkHexPath(dirs: readonly HexDirection[]): HexWalkResult {
  assertNonEmptyPath(dirs);
  let pos: HexCoord = Object.freeze({ q: 0, r: 0 });
  let maxDistance = 0;
  let furthestPos: HexCoord = pos;
  for (let i = 0; i < dirs.length; i += 1) {
    pos = advanceHexPos(pos, dirs[i]!);
    const dist = hexDistance(pos);
    if (dist > maxDistance) {
      maxDistance = dist;
      furthestPos = pos;
    }
  }
  return Object.freeze({
    finalPos: pos, finalDistance: hexDistance(pos), furthestPos, maxDistance, stepCount: dirs.length,
  });
}

/** Strategy interface selecting either Part 1 final distance or Part 2 peak distance. */
export interface HexMetricPolicy {
  readonly mode: HexMode;
  readonly label: string;
  extractMetric(result: HexWalkResult): number;
}

export const FINAL_DISTANCE_POLICY: HexMetricPolicy = Object.freeze({
  mode: 'final-distance',
  label: 'Final distance',
  extractMetric: (result: HexWalkResult) => result.finalDistance,
});

export const FURTHEST_DISTANCE_POLICY: HexMetricPolicy = Object.freeze({
  mode: 'furthest-distance',
  label: 'Furthest distance',
  extractMetric: (result: HexWalkResult) => result.maxDistance,
});

function formatTraceSummary(
  policy: HexMetricPolicy, executedSteps: number, totalMoves: number,
  pos: HexCoord, distance: number, maxDistance: number,
): string {
  const metricText = policy.mode === 'final-distance'
    ? `Current distance ${distance}`
    : `Peak distance ${maxDistance}`;
  return `After ${executedSteps}/${totalMoves} moves at (${pos.q}, ${pos.r}) · ${metricText}`;
}

/** Records a bounded sampled trace of a hex-grid walk for playback visualization. */
export function traceHexWalk(
  dirs: readonly HexDirection[], policy: HexMetricPolicy, maxSteps: number,
): readonly HexTraceFrame[] {
  assertNonEmptyPath(dirs);
  const sampleIndices = sampleTraceIndices(dirs.length + 1, validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS));
  const sampled = new Set<number>(sampleIndices);
  const frames: HexTraceFrame[] = [];
  const trail: HexCoord[] = [];
  let pos: HexCoord = Object.freeze({ q: 0, r: 0 });
  let maxDistance = 0;
  let furthestPos: HexCoord = pos;
  for (let i = 0; i <= dirs.length; i += 1) {
    if (i > 0) pos = advanceHexPos(pos, dirs[i - 1]!);
    const distance = hexDistance(pos);
    if (distance > maxDistance) { maxDistance = distance; furthestPos = pos; }
    if (sampled.has(i)) {
      trail.push(pos);
      frames.push(Object.freeze({
        step: frames.length + 1, totalSteps: sampleIndices.length, mode: policy.mode,
        executedSteps: i, totalMoves: dirs.length, position: pos, distance,
        furthestPos, maxDistance, trail: Object.freeze(trail.slice()),
        summary: formatTraceSummary(policy, i, dirs.length, pos, distance, maxDistance),
      }));
    }
  }
  return Object.freeze(frames);
}

/** Shared parameterized solver for AoC 2017 Day 11 Parts 1 and 2. */
export class HexEdSolver implements PuzzleSolver<readonly HexDirection[], number, HexTraceFrame> {
  private readonly policy: HexMetricPolicy;

  constructor(policy: HexMetricPolicy) {
    this.policy = policy;
  }

  get mode(): HexMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }

  parse(raw: string): readonly HexDirection[] {
    return parseHexPath(raw);
  }

  solve(dirs: readonly HexDirection[]): number {
    return this.policy.extractMetric(walkHexPath(dirs));
  }

  trace(dirs: readonly HexDirection[], options?: TraceOptions): readonly HexTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return traceHexWalk(dirs, this.policy, maxSteps);
  }
}
