import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseSideRows } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type TriangleCheck,
  type TriangleGroupingMode,
  type TriangleTraceFrame,
  type Triple,
} from './types';

function compareAscending(a: number, b: number): number {
  return a - b;
}

/** Returns true iff all three triangle inequalities hold strictly (`a + b > c`, etc.). */
export function isValidTriangle(sides: Triple): boolean {
  const [a, b, c] = sides;
  return a + b > c && a + c > b && b + c > a;
}

/** Evaluates a candidate triple with ascending sorted sides and strict inequality margin. */
export function evaluateTriangle(index: number, sides: Triple): TriangleCheck {
  const sorted = [...sides].sort(compareAscending);
  const sortedSides: Triple = Object.freeze([sorted[0]!, sorted[1]!, sorted[2]!] as const);
  const margin = sortedSides[0] + sortedSides[1] - sortedSides[2];
  return Object.freeze({
    index,
    sides: Object.freeze([sides[0], sides[1], sides[2]] as const),
    sortedSides,
    isValid: isValidTriangle(sides),
    margin,
  });
}

export interface TriangleGroupingPolicy {
  readonly mode: TriangleGroupingMode;
  extractTriples(rows: readonly Triple[]): readonly Triple[];
}

export const ROW_GROUPING_POLICY: TriangleGroupingPolicy = Object.freeze({
  mode: 'rows',
  extractTriples(rows: readonly Triple[]): readonly Triple[] {
    return Object.freeze(rows.map((r) => Object.freeze([r[0], r[1], r[2]] as const)));
  },
});

export const COLUMN_GROUPING_POLICY: TriangleGroupingPolicy = Object.freeze({
  mode: 'columns',
  extractTriples(rows: readonly Triple[]): readonly Triple[] {
    if (rows.length % 3 !== 0) {
      throw new Error(`Column grouping requires row count to be a multiple of 3, got ${rows.length}`);
    }
    const triples: Triple[] = [];
    for (let r = 0; r < rows.length; r += 3) {
      for (let c = 0; c < 3; c += 1) {
        triples.push(Object.freeze([rows[r]![c]!, rows[r + 1]![c]!, rows[r + 2]![c]!] as const));
      }
    }
    return Object.freeze(triples);
  },
});

function formatCheckSummary(
  checkedCount: number,
  totalCandidates: number,
  check: TriangleCheck,
  validSoFar: number,
): string {
  const [a, b, c] = check.sortedSides;
  const verdict = check.isValid ? 'VALID' : 'INVALID';
  return `[${checkedCount}/${totalCandidates}] (${a}, ${b}, ${c}) -> ${a} + ${b} - ${c} = ${check.margin} (${verdict}, valid: ${validSoFar})`;
}

function buildTraceFrames(
  candidates: readonly Triple[],
  mode: TriangleGroupingMode,
  maxSteps: number,
): readonly TriangleTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const totalCandidates = candidates.length;
  const validPrefix: number[] = [];
  let validCount = 0;
  for (let i = 0; i < totalCandidates; i += 1) {
    if (isValidTriangle(candidates[i]!)) validCount += 1;
    validPrefix.push(validCount);
  }
  const sampled = sampleTraceIndices(totalCandidates, limit);
  const frames: TriangleTraceFrame[] = [];
  for (const idx of sampled) {
    const check = evaluateTriangle(idx, candidates[idx]!);
    const checkedCount = idx + 1;
    const validSoFar = validPrefix[idx]!;
    frames.push(Object.freeze({
      step: checkedCount,
      totalSteps: totalCandidates,
      mode,
      checkedCount,
      totalCandidates,
      validSoFar,
      current: check,
      summary: formatCheckSummary(checkedCount, totalCandidates, check, validSoFar),
    }));
  }
  return Object.freeze(frames);
}

/** Reusable Advent of Code 2016 Day 3 solver parameterized by grouping policy. */
export class TrianglesSolver
  implements Required<PuzzleSolver<readonly Triple[], number, TriangleTraceFrame>>
{
  private readonly policy: TriangleGroupingPolicy;

  constructor(policy: TriangleGroupingPolicy) {
    this.policy = policy;
  }

  get mode(): TriangleGroupingMode { return this.policy.mode; }
  parse(raw: string): readonly Triple[] { return parseSideRows(raw); }

  solve(rows: readonly Triple[]): number {
    const candidates = this.policy.extractTriples(rows);
    let valid = 0;
    for (const triple of candidates) {
      if (isValidTriangle(triple)) valid += 1;
    }
    return valid;
  }

  trace(rows: readonly Triple[], options?: TraceOptions): readonly TriangleTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return buildTraceFrames(this.policy.extractTriples(rows), this.policy.mode, maxSteps);
  }
}
