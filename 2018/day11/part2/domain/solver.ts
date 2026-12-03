import { ANY_SIZE_POLICY, ChronalChargeSolver, DEFAULT_GRID_SIZE } from '../../shared';

/** Part 2 solver locating the variable-size fuel square with maximum total power on a 300x300 grid. */
export const solver = new ChronalChargeSolver(ANY_SIZE_POLICY, DEFAULT_GRID_SIZE);
