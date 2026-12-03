import type { PuzzleSolver } from '../../../../shared/core';
import {
  AXIS_ALIGNED_SQUARE_POLICY,
  FoggyForestSolver,
  type ForestGrid,
  type ForestTraceFrame,
} from '../../shared';

/** Solver for 2026 Day 3 Part 1: count axis-aligned four-tree squares. */
export const solver: PuzzleSolver<ForestGrid, number, ForestTraceFrame> = new FoggyForestSolver(
  AXIS_ALIGNED_SQUARE_POLICY,
);
