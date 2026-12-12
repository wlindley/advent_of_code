import type { PuzzleSolver } from '../../../../shared/core';
import {
  PART1_WORKSHOP_POLICY,
  WorkshopSolver,
  type WorkshopBlueprint,
  type WorkshopTraceFrame,
} from '../../shared';

/** Solver for 2026 Day 12 Part 1: shortest path after 8 recursive room expansions. */
export const solver: PuzzleSolver<WorkshopBlueprint, bigint, WorkshopTraceFrame> =
  new WorkshopSolver(PART1_WORKSHOP_POLICY);
