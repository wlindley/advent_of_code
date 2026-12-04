import { DEFAULT_STEPS, STUCK_CORNERS_POLICY, YardLifeSolver } from '../../shared';

/** Solver for AoC 2015 Day 18 Part 2: 100 generations of B3/S23 with all 4 corners stuck ON. */
export const solver = new YardLifeSolver(STUCK_CORNERS_POLICY, DEFAULT_STEPS);
