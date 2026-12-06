import type { PuzzleSolver } from '../../../../shared/core';
import {
  AirfieldGridSolver,
  type LightGraph,
  type UnfoldTraceStep,
} from '../../shared';
import { PART2_ORIENTATION_POLICY } from './orientation';

/** Solver for 2026 Day 6 Part 2: orient the unfolded grid via 3 anchors and locate target light. */
export const solver: PuzzleSolver<LightGraph, string, UnfoldTraceStep> =
  new AirfieldGridSolver(PART2_ORIENTATION_POLICY);
