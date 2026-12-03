import { CoprocessorSolver, RELEASE_H_VALUE_POLICY } from '../../shared';

/** Part 2 solver executing the coprocessor with a=1 and O(sqrt(b)) composite-loop acceleration, returning register h. */
export const solver = new CoprocessorSolver(RELEASE_H_VALUE_POLICY);
