import { OneTimePadSolver, STANDARD_PAD_POLICY } from '../../shared';

/** AoC 2016 Day 14 Part 1 solver finding the 64th standard MD5 one-time pad key. */
export const solver = new OneTimePadSolver(STANDARD_PAD_POLICY, 64);
