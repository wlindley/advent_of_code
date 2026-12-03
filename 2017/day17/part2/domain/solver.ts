import { AFTER_ZERO_POLICY, SpinlockSolver } from '../../shared';

/** Part 2 solver finding the value immediately after 0 after 50,000,000 spinlock insertions. */
export const solver = new SpinlockSolver(AFTER_ZERO_POLICY);
