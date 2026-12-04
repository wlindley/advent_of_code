import {
  ClockSignalSolver,
  DEFAULT_MAX_CANDIDATE_A,
  DEFAULT_MAX_OUTPUTS,
  DEFAULT_MAX_VM_STEPS,
} from '../../shared';

/** AoC 2016 Day 25 Part 1 solver searching lowest positive integer a for an alternating clock signal. */
export const solver = new ClockSignalSolver(
  DEFAULT_MAX_CANDIDATE_A,
  DEFAULT_MAX_VM_STEPS,
  DEFAULT_MAX_OUTPUTS,
);
