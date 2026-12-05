import type { PuzzleSolver } from '../../../../shared/core';
import {
  MicrowaveReachabilitySolver,
  createSumReachablePolicy,
  type MicrowaveButton,
  type MicrowaveTraceStep,
} from '../../shared';

export const PART1_POLICY = createSumReachablePolicy(3, 0n);

/** Solver for 2026 Day 5 Part 1: sum all distinct microwave displays reachable in <= 3 presses. */
export const solver: PuzzleSolver<readonly MicrowaveButton[], string, MicrowaveTraceStep> =
  new MicrowaveReachabilitySolver(PART1_POLICY);
