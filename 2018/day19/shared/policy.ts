import type { FlowMode } from './types';
import { DEFAULT_MAX_EXEC_STEPS } from './types';

/** Polymorphic execution policy distinguishing Part 1 (`r0 = 0`) and Part 2 (`r0 = 1`). */
export interface FlowPolicy {
  readonly mode: FlowMode;
  readonly initialR0: number;
  readonly maxSteps: number;
  readonly label: string;
}

/** Part 1 policy: boot wrist device with register 0 initialized to 0. */
export const INITIAL_R0_ZERO_POLICY: FlowPolicy = Object.freeze({
  mode: 'r0-zero',
  initialR0: 0,
  maxSteps: DEFAULT_MAX_EXEC_STEPS,
  label: 'Initial R0 = 0',
});

/** Part 2 policy: boot wrist device with register 0 initialized to 1. */
export const INITIAL_R0_ONE_POLICY: FlowPolicy = Object.freeze({
  mode: 'r0-one',
  initialR0: 1,
  maxSteps: DEFAULT_MAX_EXEC_STEPS,
  label: 'Initial R0 = 1',
});
