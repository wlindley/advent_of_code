import type { PuzzleSolver } from '../../../../shared/core';
import {
  PART1_PASSWORD_POLICY,
  WordPassSolver,
  type WordPassSpec,
  type WordPassTraceStep,
} from '../../shared';

/** Solver for 2026 Day 8 Part 1: extract the extended password slice in O(log log p) per letter. */
export const solver: PuzzleSolver<WordPassSpec, string, WordPassTraceStep> =
  new WordPassSolver(PART1_PASSWORD_POLICY);
