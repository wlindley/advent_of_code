import type { PuzzleSolver } from '../../../../shared/core';
import {
  createWindowPolicy,
  REVERSE_SLICE_RULE,
  WordPassSolver,
  type WordPassPolicy,
  type WordPassSpec,
  type WordPassTraceStep,
} from '../../shared';

export const PART2_START_OFFSET = 100_000_000_000_000n;

/** Part 2 policy shifting Password start by +10^14 before backward index tracing. */
export const PART2_PASSWORD_POLICY: WordPassPolicy = createWindowPolicy(
  'Extended Pass Password',
  REVERSE_SLICE_RULE,
  (spec: WordPassSpec): WordPassSpec =>
    Object.freeze({
      seed: spec.seed,
      passwordStart: spec.passwordStart + PART2_START_OFFSET,
      passwordLength: spec.passwordLength,
    }),
);

/** Solver for 2026 Day 8 Part 2: resolve the +10^14 shifted password window via BigInt backstepping. */
export const solver: PuzzleSolver<WordPassSpec, string, WordPassTraceStep> =
  new WordPassSolver(PART2_PASSWORD_POLICY);
