import type { PuzzleSolver } from '../../../../shared/core';
import { WarehouseSolver, type WarehouseProgram, type WarehouseTraceStep } from '../../shared';
import { PREIMAGE_COUNT_POLICY } from './policy';

/** Solver for 2026 Day 11 Part 2: count all location IDs yielding item 2026. */
export const solver: PuzzleSolver<WarehouseProgram, bigint, WarehouseTraceStep> =
  new WarehouseSolver(PREIMAGE_COUNT_POLICY);
