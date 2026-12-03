import { AFTER_LAST_POLICY, SpinlockSolver } from '../../shared';

export const solver = new SpinlockSolver(AFTER_LAST_POLICY);
