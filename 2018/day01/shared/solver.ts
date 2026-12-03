import {
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseFrequencyDrift } from './parser';
import type { CalibrationPolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type CalibrationTraceFrame,
  type FrequencyDrift,
} from './types';

/** Reusable Advent of Code 2018 Day 1 solver parameterized by calibration policy. */
export class ChronalCalibrationSolver
  implements Required<PuzzleSolver<FrequencyDrift, number, CalibrationTraceFrame>>
{
  private readonly policy: CalibrationPolicy;

  constructor(policy: CalibrationPolicy) {
    this.policy = policy;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): FrequencyDrift {
    return parseFrequencyDrift(raw);
  }

  solve(drift: FrequencyDrift): number {
    return this.policy.solve(drift);
  }

  trace(drift: FrequencyDrift, options?: TraceOptions): readonly CalibrationTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(drift, limit);
  }
}
