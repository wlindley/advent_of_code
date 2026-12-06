import type { PuzzleSolver } from '../../../../shared/core';
import {
  AirfieldGridSolver,
  CENTER_LIGHT_POLICY,
  type LightGraph,
  type UnfoldTraceStep,
} from '../../shared';

/** Solver for 2026 Day 6 Part 1: unfold the square light grid and return the center light ID. */
export const solver: PuzzleSolver<LightGraph, string, UnfoldTraceStep> =
  new AirfieldGridSolver(CENTER_LIGHT_POLICY);
