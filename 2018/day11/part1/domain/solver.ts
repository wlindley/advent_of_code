import { ChronalChargeSolver, DEFAULT_GRID_SIZE, FIXED_3X3_POLICY } from '../../shared';

/** Part 1 solver locating the 3x3 fuel square with maximum total power on a 300x300 grid. */
export const solver = new ChronalChargeSolver(FIXED_3X3_POLICY, DEFAULT_GRID_SIZE);
