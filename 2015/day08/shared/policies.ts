import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseStringLiterals, type StringLiteral } from './literal';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type LiteralInspectable,
  type MatchsticksPolicy,
  type MatchsticksTraceStep,
} from './types';

/** Part 1 policy: compares literal code length against in-memory character length. */
export const DECODE_OVERHEAD_POLICY: MatchsticksPolicy = Object.freeze({
  mode: 'part1',
  label: 'Part 1 — Decode Overhead',
  primaryLabel: 'Code chars',
  secondaryLabel: 'Memory chars',
  deltaFormula: 'code - memory',
  primaryLength: (literal: LiteralInspectable) => literal.codeLength,
  secondaryLength: (literal: LiteralInspectable) => literal.memoryLength,
  delta: (literal: LiteralInspectable) => literal.decodeDelta,
  transformedPreview: (literal: LiteralInspectable) =>
    literal.tokens.map((token) => token.decodedDisplay).join(''),
});

/** Part 2 policy: compares freshly re-encoded literal length against code length. */
export const ENCODE_OVERHEAD_POLICY: MatchsticksPolicy = Object.freeze({
  mode: 'part2',
  label: 'Part 2 — Re-encode Overhead',
  primaryLabel: 'Encoded chars',
  secondaryLabel: 'Code chars',
  deltaFormula: 'encoded - code',
  primaryLength: (literal: LiteralInspectable) => literal.encodedLength,
  secondaryLength: (literal: LiteralInspectable) => literal.codeLength,
  delta: (literal: LiteralInspectable) => literal.encodeDelta,
  transformedPreview: (literal: LiteralInspectable) => literal.encoded,
});

function buildTraceSteps(
  literals: readonly StringLiteral[],
  policy: MatchsticksPolicy,
  sampledIndices: readonly number[],
): readonly MatchsticksTraceStep[] {
  const steps: MatchsticksTraceStep[] = [];
  let cumulativePrimary = 0;
  let cumulativeSecondary = 0;
  let cumulativeDelta = 0;
  let sampleSlot = 0;

  for (let lineIndex = 0; lineIndex < literals.length; lineIndex += 1) {
    const literal = literals[lineIndex]!;
    const linePrimary = policy.primaryLength(literal);
    const lineSecondary = policy.secondaryLength(literal);
    const lineDelta = policy.delta(literal);
    cumulativePrimary += linePrimary;
    cumulativeSecondary += lineSecondary;
    cumulativeDelta += lineDelta;
    if (sampledIndices[sampleSlot] === lineIndex) {
      steps.push(
        Object.freeze({
          stepIndex: sampleSlot,
          lineIndex,
          totalLines: literals.length,
          literal,
          linePrimary,
          lineSecondary,
          lineDelta,
          cumulativePrimary,
          cumulativeSecondary,
          cumulativeDelta,
        }),
      );
      sampleSlot += 1;
    }
  }
  return Object.freeze(steps);
}

/** Shared AoC 2015 Day 8 solver parameterized by a `MatchsticksPolicy`. */
export class MatchsticksSolver implements PuzzleSolver<string, string, MatchsticksTraceStep> {
  constructor(readonly policy: MatchsticksPolicy) {
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const literals = parseStringLiterals(input);
    const total = literals.reduce((sum, literal) => sum + this.policy.delta(literal), 0);
    return String(total);
  }

  trace(input: string, options?: TraceOptions): readonly MatchsticksTraceStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const literals = parseStringLiterals(input);
    const sampledIndices = sampleTraceIndices(literals.length, limit);
    return buildTraceSteps(literals, this.policy, sampledIndices);
  }
}
