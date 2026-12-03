import { DUAL_CHANNEL_POLICY, DuetSolver } from '../../shared';

/** Part 2 solver running two concurrent Duet VMs (p=0, p=1) and counting Program 1 sends until termination/deadlock. */
export const solver = new DuetSolver(DUAL_CHANNEL_POLICY);
