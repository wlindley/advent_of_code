import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseGeneratorSeeds } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, GEN_A_FACTOR, GEN_B_FACTOR, GEN_MODULUS, LOW_16_MASK,
  type DuelMode, type DuelTraceFrame, type GeneratorSeeds,
} from './types';

export interface GeneratorJudgePolicy {
  readonly mode: DuelMode;
  readonly pairCount: number;
  readonly maskA: number;
  readonly maskB: number;
}

export const UNFILTERED_JUDGE_POLICY: GeneratorJudgePolicy = Object.freeze({
  mode: 'all-pairs', pairCount: 40_000_000, maskA: 0, maskB: 0,
});

export const PICKY_JUDGE_POLICY: GeneratorJudgePolicy = Object.freeze({
  mode: 'filtered-pairs', pairCount: 5_000_000, maskA: 3, maskB: 7,
});

/** Advances a Lehmer generator at least once until `(next & mask) === 0`. */
export function nextGeneratorValue(value: number, factor: number, mask: number): number {
  const mod = GEN_MODULUS;
  const inv31 = 1 / 2147483648;
  let next = value;
  do {
    const product = next * factor;
    const folded = (product & mod) + ((product * inv31) | 0);
    next = (folded & mod) + (folded >>> 31);
  } while ((next & mask) !== 0);
  return next;
}

function advanceUnfiltered(state: Int32Array, span: number): void {
  const mod = GEN_MODULUS;
  const facA = GEN_A_FACTOR;
  const facB = GEN_B_FACTOR;
  const mask16 = LOW_16_MASK;
  const inv31 = 1 / 2147483648;
  let a = state[0]!;
  let b = state[1]!;
  let matches = state[2]!;
  for (let i = 0; i < span; i += 1) {
    const pa = a * facA;
    const fa = (pa & mod) + ((pa * inv31) | 0);
    a = (fa & mod) + (fa >>> 31);
    const pb = b * facB;
    const fb = (pb & mod) + ((pb * inv31) | 0);
    b = (fb & mod) + (fb >>> 31);
    matches += (((a ^ b) & mask16) - 1) >>> 31;
  }
  state[0] = a;
  state[1] = b;
  state[2] = matches;
}

function advanceFiltered(state: Int32Array, span: number, maskA: number, maskB: number): void {
  const mod = GEN_MODULUS;
  const facA = GEN_A_FACTOR;
  const facB = GEN_B_FACTOR;
  const mask16 = LOW_16_MASK;
  const inv31 = 1 / 2147483648;
  let a = state[0]!;
  let b = state[1]!;
  let matches = state[2]!;
  for (let i = 0; i < span; i += 1) {
    do {
      const pa = a * facA;
      const fa = (pa & mod) + ((pa * inv31) | 0);
      a = (fa & mod) + (fa >>> 31);
    } while ((a & maskA) !== 0);
    do {
      const pb = b * facB;
      const fb = (pb & mod) + ((pb * inv31) | 0);
      b = (fb & mod) + (fb >>> 31);
    } while ((b & maskB) !== 0);
    matches += (((a ^ b) & mask16) - 1) >>> 31;
  }
  state[0] = a;
  state[1] = b;
  state[2] = matches;
}

/** Counts pairs whose lowest 16 bits match under optional generator divisibility masks. */
export function countGeneratorMatches(seeds: GeneratorSeeds, pairCount: number, maskA: number, maskB: number): number {
  if (!Number.isInteger(pairCount) || pairCount < 1) {
    throw new RangeError(`pairCount must be a positive integer, got ${pairCount}`);
  }
  const state = new Int32Array([seeds.startA, seeds.startB, 0]);
  if (maskA === 0 && maskB === 0) advanceUnfiltered(state, pairCount);
  else advanceFiltered(state, pairCount, maskA, maskB);
  return state[2]!;
}

function buildTargetPairs(pairCount: number, limit: number): readonly number[] {
  if (pairCount <= limit) return Array.from({ length: pairCount }, (_, idx) => idx + 1);
  if (limit === 1) return [pairCount];
  const targets: number[] = [];
  for (let k = 0; k < limit; k += 1) {
    targets.push(1 + Math.round((k * (pairCount - 1)) / (limit - 1)));
  }
  return targets;
}

function makeFrame(
  step: number,
  totalSteps: number,
  policy: GeneratorJudgePolicy,
  pairIndex: number,
  state: Int32Array,
): DuelTraceFrame {
  const valueA = state[0]!;
  const valueB = state[1]!;
  const matchesSoFar = state[2]!;
  const matched = ((valueA ^ valueB) & LOW_16_MASK) === 0;
  const verdict = matched ? 'MATCH' : 'no match';
  return Object.freeze({
    step, totalSteps, mode: policy.mode, pairIndex, totalPairs: policy.pairCount,
    valueA, valueB, matched, matchesSoFar,
    summary: `Pair ${pairIndex}/${policy.pairCount}: low 16 bits ${verdict} (${matchesSoFar} matches)`,
  });
}

function traceDuel(seeds: GeneratorSeeds, policy: GeneratorJudgePolicy, targets: readonly number[]): readonly DuelTraceFrame[] {
  const frames: DuelTraceFrame[] = [];
  const state = new Int32Array([seeds.startA, seeds.startB, 0]);
  const unfiltered = policy.maskA === 0 && policy.maskB === 0;
  let prevTarget = 0;
  for (let step = 0; step < targets.length; step += 1) {
    const target = targets[step]!;
    const span = target - prevTarget;
    if (unfiltered) advanceUnfiltered(state, span);
    else advanceFiltered(state, span, policy.maskA, policy.maskB);
    frames.push(makeFrame(step, targets.length, policy, target, state));
    prevTarget = target;
  }
  return Object.freeze(frames);
}

/** Shared parameterized solver for AoC 2017 Day 15 Parts 1 and 2. */
export class DuelingGeneratorsSolver implements PuzzleSolver<GeneratorSeeds, number, DuelTraceFrame> {
  private readonly policy: GeneratorJudgePolicy;

  constructor(policy: GeneratorJudgePolicy) {
    this.policy = policy;
  }

  get mode(): DuelMode {
    return this.policy.mode;
  }

  parse(raw: string): GeneratorSeeds {
    return parseGeneratorSeeds(raw);
  }

  solve(input: GeneratorSeeds): number {
    return countGeneratorMatches(input, this.policy.pairCount, this.policy.maskA, this.policy.maskB);
  }

  trace(input: GeneratorSeeds, options?: TraceOptions): readonly DuelTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const targets = buildTargetPairs(this.policy.pairCount, limit);
    return traceDuel(input, this.policy, targets);
  }
}
