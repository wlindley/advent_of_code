import { CubicleMazeSolver, createReachableWithinPolicy } from '../../shared';

/** AoC 2016 Day 13 Part 2 solver counting distinct locations reachable within 50 steps. */
export const solver = new CubicleMazeSolver(createReachableWithinPolicy(50));
