import {
  bigintIsqrt, DIRS_8, sampleTraceIndices, validateMaxSteps,
  type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parseSpiralTarget } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, type SpiralCell, type SpiralMode, type SpiralPoint, type SpiralTraceFrame } from './types';

function assertPositiveSafeInt(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a safe integer >= 1, got ${value}`);
  }
}

function ringOf(pt: SpiralPoint): number {
  return Math.max(Math.abs(pt.x), Math.abs(pt.y));
}

/** Computes exact 2D spiral coordinates (math y-up, square 1 at origin) in O(1) arithmetic. */
export function spiralCoords(index: number): SpiralPoint {
  assertPositiveSafeInt(index, 'Spiral index');
  if (index === 1) return Object.freeze({ x: 0, y: 0 });
  const k = Math.floor((Number(bigintIsqrt(BigInt(index - 1))) + 1) / 2);
  const offset = index - (2 * k - 1) * (2 * k - 1) - 1;
  const side = 2 * k;
  const leg = Math.floor(offset / side);
  const pos = offset % side;
  if (leg === 0) return Object.freeze({ x: k, y: -k + 1 + pos });
  if (leg === 1) return Object.freeze({ x: k - 1 - pos, y: k });
  if (leg === 2) return Object.freeze({ x: -k, y: k - 1 - pos });
  return Object.freeze({ x: -k + 1 + pos, y: -k });
}

/** Computes Manhattan distance from spiral square `index` back to the origin access port. */
export function spiralManhattanDistance(index: number): number {
  const pt = spiralCoords(index);
  return Math.abs(pt.x) + Math.abs(pt.y);
}

/** Generates stress-test spiral cells summing all written 8-neighbors until exceeding `target`. */
export function computeStressTestCells(target: number): readonly SpiralCell[] {
  assertPositiveSafeInt(target, 'Stress-test target');
  const values = new Map<string, number>([['0,0', 1]]);
  const cells: SpiralCell[] = [Object.freeze({ index: 1, x: 0, y: 0, value: 1 })];
  for (let index = 2; ; index += 1) {
    const pt = spiralCoords(index);
    let sum = 0;
    for (const [dr, dc] of DIRS_8) {
      const neighbor = values.get(`${pt.x + dc},${pt.y + dr}`);
      if (neighbor !== undefined) sum += neighbor;
    }
    values.set(`${pt.x},${pt.y}`, sum);
    cells.push(Object.freeze({ index, x: pt.x, y: pt.y, value: sum }));
    if (sum > target) break;
  }
  return Object.freeze(cells);
}

function buildManhattanPath(pt: SpiralPoint): readonly SpiralPoint[] {
  if (pt.x === 0 && pt.y === 0) return Object.freeze([pt]);
  if (pt.x === 0 || pt.y === 0) return Object.freeze([pt, Object.freeze({ x: 0, y: 0 })]);
  return Object.freeze([pt, Object.freeze({ x: 0, y: pt.y }), Object.freeze({ x: 0, y: 0 })]);
}

function makeManhattanFrame(
  step: number, totalSteps: number, target: number, activeCell: SpiralCell,
  cells: readonly SpiralCell[], fullPath: readonly SpiralPoint[],
): SpiralTraceFrame {
  const isLast = activeCell.index === target;
  const dist = Math.abs(activeCell.x) + Math.abs(activeCell.y);
  const summary = isLast
    ? `Square #${target.toLocaleString()} at (${activeCell.x}, ${activeCell.y}) requires ${dist.toLocaleString()} steps.`
    : `Expanding ring ${ringOf(activeCell)} to square #${activeCell.index.toLocaleString()} at (${activeCell.x}, ${activeCell.y}).`;
  return Object.freeze({
    step, totalSteps, mode: 'manhattan-distance', target, ring: ringOf(activeCell), activeCell, cells,
    manhattanPath: isLast ? fullPath : Object.freeze([]), resultValue: dist, summary,
  });
}

function traceManhattan(target: number, maxSteps: number): readonly SpiralTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const targetPt = spiralCoords(target);
  const fullPath = buildManhattanPath(targetPt);
  if (target <= 49) {
    const allCells = Array.from({ length: target }, (_, i) => {
      const pt = spiralCoords(i + 1);
      return Object.freeze({ index: i + 1, x: pt.x, y: pt.y, value: i + 1 });
    });
    return Object.freeze(
      sampleTraceIndices(target, limit).map((idx, step) =>
        makeManhattanFrame(step, target, target, allCells[idx]!, Object.freeze(allCells.slice(0, idx + 1)), fullPath),
      ),
    );
  }
  const targetRing = ringOf(targetPt);
  const milestones = sampleTraceIndices(targetRing + 1, limit).map((r) => {
    const index = r === 0 ? 1 : r === targetRing ? target : (2 * r + 1) * (2 * r + 1);
    const pt = spiralCoords(index);
    return Object.freeze({ index, x: pt.x, y: pt.y, value: index });
  });
  return Object.freeze(
    milestones.map((cell, step) =>
      makeManhattanFrame(step, targetRing + 1, target, cell, Object.freeze(milestones.slice(0, step + 1)), fullPath),
    ),
  );
}

function traceStressTest(target: number, maxSteps: number): readonly SpiralTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const allCells = computeStressTestCells(target);
  return Object.freeze(
    sampleTraceIndices(allCells.length, limit).map((cellIdx, step) => {
      const activeCell = allCells[cellIdx]!;
      const summary = cellIdx === allCells.length - 1
        ? `Square #${activeCell.index} at (${activeCell.x}, ${activeCell.y}) writes ${activeCell.value.toLocaleString()} (> ${target.toLocaleString()}).`
        : `Square #${activeCell.index} at (${activeCell.x}, ${activeCell.y}) sums neighbors = ${activeCell.value.toLocaleString()}.`;
      return Object.freeze({
        step, totalSteps: allCells.length, mode: 'stress-test', target, ring: ringOf(activeCell), activeCell,
        cells: Object.freeze(allCells.slice(0, cellIdx + 1)), manhattanPath: Object.freeze([]),
        resultValue: activeCell.value, summary,
      });
    }),
  );
}

export interface SpiralPolicy {
  readonly mode: SpiralMode;
  readonly label: string;
  solve(target: number): number;
  trace(target: number, maxSteps: number): readonly SpiralTraceFrame[];
}

export const MANHATTAN_DISTANCE_POLICY: SpiralPolicy = Object.freeze({
  mode: 'manhattan-distance',
  label: 'Manhattan Distance',
  solve: spiralManhattanDistance,
  trace: traceManhattan,
});

export const STRESS_TEST_POLICY: SpiralPolicy = Object.freeze({
  mode: 'stress-test',
  label: 'Neighbor Stress Test',
  solve: (target: number) => computeStressTestCells(target).at(-1)!.value,
  trace: traceStressTest,
});

/** Policy-parameterized solver for AoC 2017 Day 3 ("Spiral Memory"). */
export class SpiralMemorySolver implements PuzzleSolver<number, number, SpiralTraceFrame> {
  private readonly policy: SpiralPolicy;
  constructor(policy: SpiralPolicy) { this.policy = policy; Object.freeze(this); }
  get mode(): SpiralMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): number { return parseSpiralTarget(raw); }
  solve(target: number): number { return this.policy.solve(target); }
  trace(target: number, options?: TraceOptions): readonly SpiralTraceFrame[] {
    return this.policy.trace(target, options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps);
  }
}
