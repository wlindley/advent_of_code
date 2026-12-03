import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseMemoryBanks } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type CycleDetectionResult,
  type ReallocationMode,
  type ReallocationTraceFrame,
} from './types';

export interface ReallocationPolicy {
  readonly mode: ReallocationMode;
  readonly label: string;
  extractMetric(result: CycleDetectionResult): number;
}

export const CYCLES_TO_REPEAT_POLICY: ReallocationPolicy = Object.freeze({
  mode: 'cycles-to-repeat',
  label: 'Cycles to Repeat',
  extractMetric: (result: CycleDetectionResult) => result.cyclesToRepeat,
});

export const LOOP_LENGTH_POLICY: ReallocationPolicy = Object.freeze({
  mode: 'loop-length',
  label: 'Loop Length',
  extractMetric: (result: CycleDetectionResult) => result.loopLength,
});

function assertNonEmptyBanks(banks: readonly number[]): void {
  if (banks.length === 0) throw new Error('Memory bank list must not be empty');
}

/** Returns the lowest index of a memory bank holding the maximum block count. */
export function findRichestBank(banks: readonly number[]): number {
  assertNonEmptyBanks(banks);
  let best = 0;
  for (let i = 1; i < banks.length; i += 1) {
    if (banks[i]! > banks[best]!) best = i;
  }
  return best;
}

/** Performs one O(N) block redistribution from the richest bank using quotient + remainder. */
export function redistributeOnce(banks: readonly number[]): {
  readonly next: readonly number[];
  readonly sourceBank: number;
  readonly blocks: number;
} {
  const sourceBank = findRichestBank(banks);
  const n = banks.length;
  const next = [...banks];
  const blocks = next[sourceBank]!;
  next[sourceBank] = 0;
  const base = Math.floor(blocks / n);
  const rem = blocks % n;
  if (base > 0) {
    for (let i = 0; i < n; i += 1) next[i] = next[i]! + base;
  }
  for (let offset = 0; offset < rem; offset += 1) {
    const idx = (sourceBank + 1 + offset) % n;
    next[idx] = next[idx]! + 1;
  }
  return Object.freeze({ next: Object.freeze(next), sourceBank, blocks });
}

/** Runs cycle detection until a bank configuration repeats and reports rho-cycle metrics. */
export function detectReallocationCycle(initialBanks: readonly number[]): CycleDetectionResult {
  assertNonEmptyBanks(initialBanks);
  let current: readonly number[] = Object.freeze([...initialBanks]);
  const seen = new Map<string, number>([[current.join(','), 0]]);
  let cyclesToRepeat = 0;
  let firstSeenCycle = 0;
  for (let cycle = 1; ; cycle += 1) {
    current = redistributeOnce(current).next;
    const key = current.join(',');
    const prev = seen.get(key);
    if (prev !== undefined) {
      cyclesToRepeat = cycle;
      firstSeenCycle = prev;
      break;
    }
    seen.set(key, cycle);
  }
  return Object.freeze({ cyclesToRepeat, firstSeenCycle, loopLength: cyclesToRepeat - firstSeenCycle, repeatedState: current });
}

function buildFrameSummary(
  cycle: number, bankCount: number, sourceBank: number | null,
  blocks: number, isRepeat: boolean, result: CycleDetectionResult, policy: ReallocationPolicy,
): string {
  if (cycle === 0) return `Initial configuration across ${bankCount} banks (${policy.label}).`;
  if (isRepeat) {
    return `Cycle ${cycle}: repeated state first seen at cycle ${result.firstSeenCycle} (loop length ${result.loopLength}).`;
  }
  return `Cycle ${cycle}: redistributed ${blocks.toLocaleString()} blocks from bank #${sourceBank}.`;
}

function makeFrame(
  step: number, totalSteps: number, cycle: number, banks: readonly number[],
  sourceBank: number | null, blocks: number, result: CycleDetectionResult, policy: ReallocationPolicy,
): ReallocationTraceFrame {
  const isRepeat = cycle === result.cyclesToRepeat;
  return Object.freeze({
    step, totalSteps, mode: policy.mode, cycle, banks, sourceBank,
    redistributedBlocks: blocks,
    firstSeenCycle: isRepeat ? result.firstSeenCycle : null,
    loopLength: isRepeat ? result.loopLength : null,
    isRepeat,
    summary: buildFrameSummary(cycle, banks.length, sourceBank, blocks, isRepeat, result, policy),
  });
}

/** Emits up to `maxSteps` uniformly sampled trace frames from initial state to first repeat. */
export function traceReallocation(
  initialBanks: readonly number[],
  policy: ReallocationPolicy,
  maxSteps: number,
): readonly ReallocationTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const result = detectReallocationCycle(initialBanks);
  const totalSteps = result.cyclesToRepeat + 1;
  const sampled = new Set(sampleTraceIndices(totalSteps, limit));
  const frames: ReallocationTraceFrame[] = [];
  let current: readonly number[] = Object.freeze([...initialBanks]);
  let sourceBank: number | null = null;
  let blocks = 0;
  for (let cycle = 0; cycle <= result.cyclesToRepeat; cycle += 1) {
    if (sampled.has(cycle)) {
      frames.push(makeFrame(frames.length, totalSteps, cycle, current, sourceBank, blocks, result, policy));
    }
    if (cycle === result.cyclesToRepeat) break;
    const step = redistributeOnce(current);
    current = step.next;
    sourceBank = step.sourceBank;
    blocks = step.blocks;
  }
  return Object.freeze(frames);
}

/** Policy-parameterized solver for AoC 2017 Day 6 ("Memory Reallocation"). */
export class MemoryReallocationSolver implements PuzzleSolver<readonly number[], number, ReallocationTraceFrame> {
  private readonly policy: ReallocationPolicy;
  constructor(policy: ReallocationPolicy) { this.policy = policy; Object.freeze(this); }
  get mode(): ReallocationMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly number[] { return parseMemoryBanks(raw); }
  solve(banks: readonly number[]): number { return this.policy.extractMetric(detectReallocationCycle(banks)); }
  trace(banks: readonly number[], options?: TraceOptions): readonly ReallocationTraceFrame[] {
    const limit = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return traceReallocation(banks, this.policy, limit);
  }
}
