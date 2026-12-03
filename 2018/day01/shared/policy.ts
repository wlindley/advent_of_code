import {
  computeFinalFrequency,
  findFirstRepeatedFrequency,
  traceFinalFrequency,
  traceFirstRepeat,
} from './calibration';
import type { CalibrationTraceFrame, FrequencyDrift } from './types';

export interface CalibrationPolicy {
  readonly id: 'final-frequency' | 'first-repeat';
  readonly label: string;
  solve(drift: FrequencyDrift): number;
  trace(drift: FrequencyDrift, maxSteps: number): readonly CalibrationTraceFrame[];
}

/** Part 1 policy: compute net frequency drift after one complete pass. */
export const FINAL_FREQUENCY_POLICY: CalibrationPolicy = Object.freeze({
  id: 'final-frequency',
  label: 'Final Frequency',
  solve: computeFinalFrequency,
  trace: traceFinalFrequency,
});

function solveFirstRepeat(drift: FrequencyDrift): number {
  return findFirstRepeatedFrequency(drift).frequency;
}

/** Part 2 policy: detect the earliest frequency reached twice across cycles. */
export const FIRST_REPEAT_POLICY: CalibrationPolicy = Object.freeze({
  id: 'first-repeat',
  label: 'First Repeat',
  solve: solveFirstRepeat,
  trace: traceFirstRepeat,
});
