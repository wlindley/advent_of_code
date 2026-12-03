import {
  modPositiveBigInt,
  sampleTraceIndices,
  solveCongruences,
  validateMaxSteps,
  type Congruence,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseDiscs } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type DiscFrameState,
  type DiscSpec,
  type SculptureMode,
  type SculpturePolicy,
  type SculptureTraceFrame,
} from './types';

interface AlignmentSolution {
  readonly effectiveDiscs: readonly DiscSpec[];
  readonly pressTime: bigint;
  readonly period: bigint;
}

/** Leaves the parsed disc stack unchanged (AoC 2016 Day 15 Part 1). */
export const STANDARD_SCULPTURE_POLICY: SculpturePolicy = Object.freeze({
  mode: 'standard' as const,
  apply(discs: readonly DiscSpec[]): readonly DiscSpec[] {
    return Object.freeze([...discs]);
  },
});

/** Creates a policy that appends an extra bottom disc `(N+1)` with the given slot count and start position. */
export function createAppendedDiscPolicy(positions: number, startPosition: number): SculpturePolicy {
  if (!Number.isInteger(positions) || positions < 1) {
    throw new RangeError(`Appended disc positions must be a positive integer, got ${positions}`);
  }
  if (!Number.isInteger(startPosition) || startPosition < 0 || startPosition >= positions) {
    throw new RangeError(`Appended disc startPosition must be in [0, ${positions - 1}], got ${startPosition}`);
  }
  return Object.freeze({
    mode: 'extra-disc' as const,
    apply(discs: readonly DiscSpec[]): readonly DiscSpec[] {
      const extra = Object.freeze({ id: discs.length + 1, positions, startPosition });
      return Object.freeze([...discs, extra]);
    },
  });
}

/** Appends Disc #(N+1) with 11 positions starting at position 0 (AoC 2016 Day 15 Part 2). */
export const EXTRA_11_SLOT_DISC_POLICY: SculpturePolicy = createAppendedDiscPolicy(11, 0);

function discToCongruence(disc: DiscSpec): Congruence {
  const modulus = BigInt(disc.positions);
  const remainder = modPositiveBigInt(-BigInt(disc.id + disc.startPosition), modulus);
  return Object.freeze({ remainder, modulus });
}

function solveOrThrow(congruences: readonly Congruence[]): Congruence {
  try {
    return solveCongruences(congruences);
  } catch {
    throw new Error('No button-press time aligns all discs');
  }
}

function resolveAlignment(policy: SculpturePolicy, discs: readonly DiscSpec[]): AlignmentSolution {
  const effectiveDiscs = policy.apply(discs);
  if (effectiveDiscs.length === 0) {
    throw new Error('At least one disc is required');
  }
  const congruences: Congruence[] = [];
  for (const disc of effectiveDiscs) {
    congruences.push(discToCongruence(disc));
  }
  const solution = solveOrThrow(congruences);
  return { effectiveDiscs, pressTime: solution.remainder, period: solution.modulus };
}

function buildDiscFrameState(disc: DiscSpec, currentTime: bigint, capsuleDepth: number): DiscFrameState {
  const modulus = BigInt(disc.positions);
  const currentPosition = Number((BigInt(disc.startPosition) + currentTime) % modulus);
  const remainder = modPositiveBigInt(-BigInt(disc.id + disc.startPosition), modulus);
  return Object.freeze({
    discId: disc.id,
    positions: disc.positions,
    startPosition: disc.startPosition,
    currentPosition,
    remainder,
    capsuleAtDisc: disc.id === capsuleDepth,
    aligned: currentPosition === 0,
  });
}

function buildTraceFrame(
  step: number,
  totalFrames: number,
  capsuleDepth: number,
  alignment: AlignmentSolution,
): SculptureTraceFrame {
  const currentTime = alignment.pressTime + BigInt(capsuleDepth);
  const discStates: DiscFrameState[] = [];
  for (const disc of alignment.effectiveDiscs) {
    discStates.push(buildDiscFrameState(disc, currentTime, capsuleDepth));
  }
  return Object.freeze({
    step,
    totalFrames,
    capsuleDepth,
    totalDiscs: alignment.effectiveDiscs.length,
    pressTime: alignment.pressTime,
    period: alignment.period,
    currentTime,
    discs: Object.freeze(discStates),
  });
}

/** Policy-driven generalized CRT kinetic sculpture solver and drop simulator for AoC 2016 Day 15. */
export class KineticSculptureSolver implements PuzzleSolver<readonly DiscSpec[], bigint, SculptureTraceFrame> {
  private readonly policy: SculpturePolicy;

  constructor(policy: SculpturePolicy) {
    this.policy = policy;
  }

  get mode(): SculptureMode {
    return this.policy.mode;
  }

  parse(rawInput: string): readonly DiscSpec[] {
    return parseDiscs(rawInput);
  }

  solve(discs: readonly DiscSpec[]): bigint {
    return resolveAlignment(this.policy, discs).pressTime;
  }

  trace(discs: readonly DiscSpec[], options?: TraceOptions): readonly SculptureTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const alignment = resolveAlignment(this.policy, discs);
    const totalSimSteps = alignment.effectiveDiscs.length + 1;
    const sampled = sampleTraceIndices(totalSimSteps, limit);
    const frames: SculptureTraceFrame[] = [];
    for (let step = 0; step < sampled.length; step += 1) {
      frames.push(buildTraceFrame(step, sampled.length, sampled[step]!, alignment));
    }
    return Object.freeze(frames);
  }
}
