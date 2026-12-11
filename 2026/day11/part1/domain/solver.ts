import type { PuzzleSolver } from '../../../../shared/core';
import {
  PART1_WAREHOUSE_POLICY,
  WarehouseSolver,
  type WarehouseProgram,
  type WarehouseTraceStep,
} from '../../shared';

/** Solver for 2026 Day 11 Part 1: compute location ID for item 2026. */
export const solver: PuzzleSolver<WarehouseProgram, bigint, WarehouseTraceStep> =
  new WarehouseSolver(PART1_WAREHOUSE_POLICY);
