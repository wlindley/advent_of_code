import { DEFAULT_STEPS, STANDARD_CORNER_POLICY, YardLifeSolver } from '../../shared';

/** Part 1 solver: standard B3/S23 Game of Life for 100 steps. */
export const solver = new YardLifeSolver(STANDARD_CORNER_POLICY, DEFAULT_STEPS);
