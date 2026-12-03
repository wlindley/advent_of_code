import type { IpProgram } from '../../shared/wristDevice';
import { collectHaltCandidates } from './executor';
import { DEFAULT_MAX_VM_STEPS, type ConversionMode } from './types';

/** Polymorphic conversion policy distinguishing Part 1 (fewest steps) and Part 2 (most steps). */
export interface ConversionPolicy {
  readonly mode: ConversionMode;
  readonly maxVmSteps: number;
  readonly label: string;
  solve(program: IpProgram): number;
}

/** Part 1 policy: return the first halt-comparison candidate (`R0` halting in fewest steps). */
export const FEWEST_STEPS_POLICY: ConversionPolicy = Object.freeze({
  mode: 'fewest-steps',
  maxVmSteps: DEFAULT_MAX_VM_STEPS,
  label: 'Fewest Steps (First Halt Value)',
  solve(program: IpProgram): number {
    return collectHaltCandidates(program, true, true, DEFAULT_MAX_VM_STEPS).firstValue;
  },
});

/** Part 2 policy: return the last unique halt candidate before the first cycle repeat. */
export const MOST_STEPS_POLICY: ConversionPolicy = Object.freeze({
  mode: 'most-steps',
  maxVmSteps: DEFAULT_MAX_VM_STEPS,
  label: 'Most Steps (Last Unique Halt Value)',
  solve(program: IpProgram): number {
    return collectHaltCandidates(program, false, true, DEFAULT_MAX_VM_STEPS).lastUniqueValue;
  },
});

/** Alias for Part 2 zero-churn reuse (`LAST_UNIQUE_HALT_VALUE_POLICY`). */
export const LAST_UNIQUE_HALT_VALUE_POLICY: ConversionPolicy = MOST_STEPS_POLICY;
