import { CircuitSolver, DirectCircuitPolicy } from '../../shared';

/** AoC 2015 Day 7 Part 1 solver evaluating wire `a` via direct topological propagation. */
export const solver = new CircuitSolver(new DirectCircuitPolicy(), 'a');
