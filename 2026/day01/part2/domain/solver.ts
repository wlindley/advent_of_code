import {
  compareLeastCommon,
  createFrequencyProductSolver,
  DEFAULT_MAX_TRACE_STEPS,
  LEADERBOARD_LIMIT,
  TOP_COMMON_COUNT,
  type InventoryScanFrame,
} from '../../shared';

export { DEFAULT_MAX_TRACE_STEPS, LEADERBOARD_LIMIT, TOP_COMMON_COUNT, type InventoryScanFrame };

/** Solver for 2026 Day 1 Part 2: product of the 3 least common container IDs. */
export const solver = createFrequencyProductSolver(compareLeastCommon);
