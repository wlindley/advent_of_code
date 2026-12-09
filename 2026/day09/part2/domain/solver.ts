import type { PuzzleSolver } from '../../../../shared/core';
import { MainboardSolver, type MainboardGrid, type MainboardTraceStep } from '../../shared';
import { SINGLE_LOOP_POLICY } from './singleLoop';

/** Solver for 2026 Day 9 Part 2: repair every trace into a single closed loop. */
export const solver: PuzzleSolver<MainboardGrid, bigint, MainboardTraceStep> =
  new MainboardSolver(SINGLE_LOOP_POLICY);
