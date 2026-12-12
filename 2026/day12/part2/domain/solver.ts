import { createFinaleSolver, type FinaleTraceFrame, type PuzzleSolver } from '../../../../shared/core';

export const TOTAL_2026_STARS = 24;

/** Solver for 2026 Day 12 Part 2 finale: verifies all 23 prerequisite stars and submits 0. */
export const solver: Required<PuzzleSolver<number, number, FinaleTraceFrame>> =
  createFinaleSolver(TOTAL_2026_STARS);
