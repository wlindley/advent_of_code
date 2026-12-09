import type { PuzzleSolver } from '../../../../shared/core';
import {
  LOCAL_DEGREE_POLICY,
  MainboardSolver,
  type MainboardGrid,
  type MainboardTraceStep,
} from '../../shared';

/** Solver for 2026 Day 9 Part 1: deduce mainboard traces by local degree-2 propagation. */
export const solver: PuzzleSolver<MainboardGrid, bigint, MainboardTraceStep> =
  new MainboardSolver(LOCAL_DEGREE_POLICY);
