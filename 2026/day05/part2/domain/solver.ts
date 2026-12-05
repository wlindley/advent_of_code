import type { PuzzleSolver } from '../../../../shared/core';
import {
  BoundedMicrowaveSolver,
  type MicrowaveButton,
  type MicrowaveTraceStep,
} from '../../shared';

export const PART2_MAX_DISPLAY = 9999n;

/** Solver for 2026 Day 5 Part 2: sum all distinct 4-digit displays reachable in any presses. */
export const solver: PuzzleSolver<readonly MicrowaveButton[], string, MicrowaveTraceStep> =
  new BoundedMicrowaveSolver(PART2_MAX_DISPLAY, 0n);
