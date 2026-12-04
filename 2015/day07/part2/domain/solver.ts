import { CircuitSolver, FeedbackOverridePolicy } from '../../shared';

/** Solver for AoC 2015 Day 7 Part 2: feed wire a back into wire b and re-evaluate wire a. */
export const solver = new CircuitSolver(new FeedbackOverridePolicy('b'), 'a');
