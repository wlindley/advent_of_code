import { OneTimePadSolver, STRETCHED_PAD_POLICY } from '../../shared';

/** AoC 2016 Day 14 Part 2 solver finding the 64th 2016-round key-stretched MD5 key. */
export const solver = new OneTimePadSolver(STRETCHED_PAD_POLICY, 64);
