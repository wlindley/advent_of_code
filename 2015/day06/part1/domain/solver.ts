import { BINARY_LIGHT_POLICY, GRID_SIZE, LightGridSolver } from '../../shared';

/** AoC 2015 Day 6 Part 1 solver using the binary on/off light control policy. */
export const solver = new LightGridSolver(BINARY_LIGHT_POLICY, GRID_SIZE);
