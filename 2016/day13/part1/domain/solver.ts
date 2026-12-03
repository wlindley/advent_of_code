import { CubicleMazeSolver, createShortestPathPolicy } from '../../shared';

/** AoC 2016 Day 13 Part 1 solver finding the shortest path from (1, 1) to (31, 39). */
export const solver = new CubicleMazeSolver(createShortestPathPolicy(31, 39, 50_000));
