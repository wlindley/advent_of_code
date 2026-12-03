import { CYCLES_TO_REPEAT_POLICY, MemoryReallocationSolver } from '../../shared';

/** AoC 2017 Day 6 Part 1 solver counting redistribution cycles until a state repeats. */
export const solver = new MemoryReallocationSolver(CYCLES_TO_REPEAT_POLICY);
