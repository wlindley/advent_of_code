import { FlowSolver, INITIAL_R0_ZERO_POLICY } from '../../shared';

/** Part 1 solver running the wrist-device program from initial state `r0 = 0`. */
export const solver = new FlowSolver(INITIAL_R0_ZERO_POLICY);
