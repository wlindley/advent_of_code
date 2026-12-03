import {
  compareMostCommon,
  createFrequencyProductSolver,
  DEFAULT_MAX_TRACE_STEPS,
  LEADERBOARD_LIMIT,
  TOP_COMMON_COUNT,
  type InventoryScanFrame,
} from '../../shared';

export { DEFAULT_MAX_TRACE_STEPS, LEADERBOARD_LIMIT, TOP_COMMON_COUNT, type InventoryScanFrame };

/** Solver for 2026 Day 1 Part 1: product of the 3 most common container IDs. */
export const solver = createFrequencyProductSolver(compareMostCommon);
