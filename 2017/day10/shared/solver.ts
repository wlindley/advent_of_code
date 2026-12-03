import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import {
  KNOT_HASH_ROUNDS, KNOT_RING_SIZE, applyKnotStep, asciiToKnotLengths,
  computeDenseHash, formatDenseHashHex, knotHashHex, runKnotRounds,
} from '../../shared/knotHash';
import { parseCommaLengths } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, type KnotMode, type KnotTraceFrame } from './types';

export interface KnotHashPolicy {
  readonly mode: KnotMode;
  readonly label: string;
  solve(trimmedInput: string): string;
  trace(trimmedInput: string, maxSteps: number): readonly KnotTraceFrame[];
}

function createInitialRing(): number[] {
  return Array.from({ length: KNOT_RING_SIZE }, (_, i) => i);
}

function buildSingleFrame(
  step: number, totalSteps: number, twistIndex: number,
  position: number, skip: number, activeLength: number | null, ring: readonly number[],
): KnotTraceFrame {
  const answerPreview = String(ring[0]! * ring[1]!);
  const summary = activeLength === null
    ? `Complete · ring[0]×ring[1] = ${ring[0]!}×${ring[1]!} = ${answerPreview}`
    : `Twist #${twistIndex + 1} · len=${activeLength} at pos=${position}, skip=${skip} · preview=${answerPreview}`;
  return Object.freeze({
    step, totalSteps, mode: 'single-round-product', round: twistIndex === 0 ? 0 : 1, totalRounds: 1,
    position, skip, activeLength, ring: Object.freeze(ring.slice()), denseHex: null, answerPreview, summary,
  });
}

function traceSingleRound(trimmedInput: string, maxSteps: number): readonly KnotTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const lengths = parseCommaLengths(trimmedInput);
  const totalSteps = lengths.length + 1;
  const sampled = new Set(sampleTraceIndices(totalSteps, limit));
  const ring = createInitialRing();
  const frames: KnotTraceFrame[] = [];
  let position = 0;
  let skip = 0;
  for (let i = 0; i <= lengths.length; i += 1) {
    const activeLength = i < lengths.length ? lengths[i]! : null;
    if (sampled.has(i)) {
      frames.push(buildSingleFrame(frames.length, totalSteps, i, position, skip, activeLength, ring));
    }
    if (i < lengths.length) {
      const next = applyKnotStep(ring, position, skip, lengths[i]!);
      position = next.position;
      skip = next.skip;
    }
  }
  return Object.freeze(frames);
}

function buildDenseFrame(
  step: number, totalSteps: number, round: number,
  position: number, skip: number, ring: readonly number[],
): KnotTraceFrame {
  const denseHex = formatDenseHashHex(computeDenseHash(ring));
  const summary = `Round ${round}/${KNOT_HASH_ROUNDS} · pos=${position}, skip=${skip} · digest=${denseHex.slice(0, 12)}…`;
  return Object.freeze({
    step, totalSteps, mode: 'dense-knot-hash', round, totalRounds: KNOT_HASH_ROUNDS,
    position, skip, activeLength: null, ring: Object.freeze(ring.slice()), denseHex, answerPreview: denseHex, summary,
  });
}

function applyOneRound(
  ring: number[], lengths: readonly number[], position: number, skip: number,
): { readonly position: number; readonly skip: number } {
  let pos = position;
  let curSkip = skip;
  for (let i = 0; i < lengths.length; i += 1) {
    const next = applyKnotStep(ring, pos, curSkip, lengths[i]!);
    pos = next.position;
    curSkip = next.skip;
  }
  return { position: pos, skip: curSkip };
}

function traceDenseHash(trimmedInput: string, maxSteps: number): readonly KnotTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const lengths = asciiToKnotLengths(trimmedInput);
  const totalSteps = KNOT_HASH_ROUNDS + 1;
  const sampled = new Set(sampleTraceIndices(totalSteps, limit));
  const ring = createInitialRing();
  const frames: KnotTraceFrame[] = [];
  let position = 0;
  let skip = 0;
  for (let round = 0; round <= KNOT_HASH_ROUNDS; round += 1) {
    if (sampled.has(round)) {
      frames.push(buildDenseFrame(frames.length, totalSteps, round, position, skip, ring));
    }
    if (round < KNOT_HASH_ROUNDS) {
      const next = applyOneRound(ring, lengths, position, skip);
      position = next.position;
      skip = next.skip;
    }
  }
  return Object.freeze(frames);
}

export const SINGLE_ROUND_POLICY: KnotHashPolicy = Object.freeze({
  mode: 'single-round-product',
  label: 'Single Round Product',
  solve(trimmedInput: string): string {
    const state = runKnotRounds(parseCommaLengths(trimmedInput), KNOT_RING_SIZE, 1);
    return String(state.ring[0]! * state.ring[1]!);
  },
  trace: traceSingleRound,
});

export const DENSE_HASH_POLICY: KnotHashPolicy = Object.freeze({
  mode: 'dense-knot-hash',
  label: 'Dense Knot Hash',
  solve(trimmedInput: string): string {
    return knotHashHex(trimmedInput);
  },
  trace: traceDenseHash,
});

/** Policy-parameterized solver for AoC 2017 Day 10 ("Knot Hash"). */
export class KnotHashSolver implements PuzzleSolver<string, string, KnotTraceFrame> {
  private readonly policy: KnotHashPolicy;

  constructor(policy: KnotHashPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  get mode(): KnotMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): string { return raw.trim(); }
  solve(trimmedInput: string): string { return this.policy.solve(trimmedInput); }
  trace(trimmedInput: string, options?: TraceOptions): readonly KnotTraceFrame[] {
    return this.policy.trace(
      trimmedInput,
      options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps,
    );
  }
}
