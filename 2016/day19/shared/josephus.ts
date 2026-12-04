import {
  sampleTraceIndices, validateMaxSteps,
  type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parseElfCount } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, MAX_SIMULATION_ELVES,
  type JosephusFrame, type JosephusInput, type JosephusPolicy, type JosephusReductionStep,
} from './types';

function largestPowerOfTwoAtMost(n: number): { power: number; exp: number } {
  let power = 1;
  let exp = 0;
  while (power <= n / 2) { power *= 2; exp += 1; }
  return { power, exp };
}

function strictPowerOfThreeBelow(n: number): { power: number; exp: number } {
  let power = 1;
  let exp = 0;
  while (power * 3 < n) { power *= 3; exp += 1; }
  return { power, exp };
}

function step(
  label: string, formula: string, activeCount: number, highlightElf: number, eliminatedFraction: number,
): JosephusReductionStep {
  return Object.freeze({ label, formula, activeCount, highlightElf, eliminatedFraction });
}

function describeLeftReduction(elfCount: number): readonly JosephusReductionStep[] {
  const { power, exp } = largestPowerOfTwoAtMost(elfCount);
  const rem = elfCount - power;
  const winner = 2 * rem + 1;
  return Object.freeze([
    step('Initial Circle', `N = ${elfCount}`, elfCount, 1, 0),
    step('Largest Power of 2', `p = 2^${exp} = ${power} <= ${elfCount}`, elfCount, 1, 0),
    step('Eliminate Remainder', `r = ${elfCount} - ${power} = ${rem}`, power, winner, rem / elfCount),
    step('Winner Crowned', `winner = 2 * ${rem} + 1 = ${winner}`, 1, winner, (elfCount - 1) / elfCount),
  ]);
}

function describeAcrossReduction(elfCount: number): readonly JosephusReductionStep[] {
  if (elfCount === 1) {
    return Object.freeze([
      step('Initial Circle', 'N = 1', 1, 1, 0),
      step('Base Case', 'N = 1 => winner = 1', 1, 1, 0),
      step('No Eliminations', '0 elves removed', 1, 1, 0),
      step('Winner Crowned', 'winner = 1', 1, 1, 0),
    ]);
  }
  const { power, exp } = strictPowerOfThreeBelow(elfCount);
  const winner = elfCount <= 2 * power ? elfCount - power : 2 * elfCount - 3 * power;
  const regime = elfCount <= 2 * power
    ? step('Linear Regime (N <= 2p)', `${elfCount} <= ${2 * power} => N - p = ${winner}`, power, winner, (elfCount - power) / elfCount)
    : step('Double-Step Regime (N > 2p)', `${elfCount} > ${2 * power} => 2N - 3p = ${winner}`, power, winner, (elfCount - power) / elfCount);
  return Object.freeze([
    step('Initial Circle', `N = ${elfCount}`, elfCount, 1, 0),
    step('Strict Power of 3', `p = 3^${exp} = ${power} < ${elfCount}`, elfCount, 1, 0),
    regime,
    step('Winner Crowned', `winner = ${winner}`, 1, winner, (elfCount - 1) / elfCount),
  ]);
}

/** Part 1 policy: each remaining Elf steals from the next remaining Elf clockwise. */
export const STEAL_LEFT_POLICY: JosephusPolicy = Object.freeze({
  id: 'left',
  label: 'Steal Left (Clockwise +1)',
  baseRadix: 2,
  solve: (n: number): number => 2 * (n - largestPowerOfTwoAtMost(n).power) + 1,
  targetOffset: (): number => 1,
  describeReduction: describeLeftReduction,
});

/** Part 2 policy: each remaining Elf steals from the Elf across the circle (`floor(rem / 2)`). */
export const STEAL_ACROSS_POLICY: JosephusPolicy = Object.freeze({
  id: 'across',
  label: 'Steal Across (Opposite)',
  baseRadix: 3,
  solve: (n: number): number => {
    if (n === 1) return 1;
    const p = strictPowerOfThreeBelow(n).power;
    return n <= 2 * p ? n - p : 2 * n - 3 * p;
  },
  targetOffset: (remainingCount: number): number => Math.floor(remainingCount / 2),
  describeReduction: describeAcrossReduction,
});

function createSimFrame(
  stepIndex: number, elfCount: number, ring: readonly number[], presents: readonly number[],
  stealerElf: number | null, victimElf: number | null, note: string,
): JosephusFrame {
  const winner = ring.length === 1 ? ring[0]! : null;
  return Object.freeze({
    mode: 'simulation', stepIndex, elfCount, remainingCount: ring.length, winner, note,
    presents: Object.freeze(presents.slice()), stealerElf, victimElf,
    activeRing: Object.freeze(ring.slice()), formula: null, highlightElf: winner,
    eliminatedFraction: (elfCount - ring.length) / elfCount,
  });
}

function buildSimulationFrames(elfCount: number, policy: JosephusPolicy): readonly JosephusFrame[] {
  const ring = Array.from({ length: elfCount }, (_, i) => i + 1);
  const presents = Array.from({ length: elfCount }, () => 1);
  const initNote = elfCount === 1
    ? 'Only Elf 1 is in the circle and holds 1 present.'
    : `Initial circle of ${elfCount} elves, each holding 1 present.`;
  const frames: JosephusFrame[] = [createSimFrame(0, elfCount, ring, presents, null, null, initNote)];
  let pos = 0;
  for (let stepIndex = 1; ring.length > 1; stepIndex += 1) {
    const stealer = ring[pos]!;
    const victimPos = (pos + policy.targetOffset(ring.length)) % ring.length;
    const victim = ring[victimPos]!;
    presents[stealer - 1]! += presents[victim - 1]!;
    presents[victim - 1] = 0;
    ring.splice(victimPos, 1);
    pos = (victimPos > pos ? pos + 1 : pos) % ring.length;
    const note = ring.length === 1
      ? `Elf ${stealer} steals from Elf ${victim} and wins all ${elfCount} presents!`
      : `Elf ${stealer} steals from Elf ${victim} (${ring.length} remaining).`;
    frames.push(createSimFrame(stepIndex, elfCount, ring, presents, stealer, victim, note));
  }
  return frames;
}

function buildAnalyticFrames(elfCount: number, policy: JosephusPolicy): readonly JosephusFrame[] {
  const steps = policy.describeReduction(elfCount);
  const winner = policy.solve(elfCount);
  return steps.map((s, idx) => Object.freeze({
    mode: 'analytic', stepIndex: idx, elfCount, remainingCount: s.activeCount,
    winner: idx === steps.length - 1 ? winner : null, note: `${s.label}: ${s.formula}`,
    presents: null, stealerElf: null, victimElf: null, activeRing: null,
    formula: s.formula, highlightElf: s.highlightElf, eliminatedFraction: s.eliminatedFraction,
  }));
}

/** Policy-parameterized Josephus solver supporting O(log N) solving and dual-mode tracing. */
export class JosephusSolver implements PuzzleSolver<JosephusInput, string, JosephusFrame> {
  readonly policy: JosephusPolicy;

  constructor(policy: JosephusPolicy) { this.policy = policy; }
  parse(raw: string): JosephusInput { return parseElfCount(raw); }
  solve(input: JosephusInput): string { return String(this.policy.solve(input.elfCount)); }

  trace(input: JosephusInput, options?: TraceOptions): readonly JosephusFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const all = input.elfCount <= MAX_SIMULATION_ELVES
      ? buildSimulationFrames(input.elfCount, this.policy)
      : buildAnalyticFrames(input.elfCount, this.policy);
    const indices = sampleTraceIndices(all.length, limit);
    return Object.freeze(indices.map((i) => all[i]!));
  }
}
