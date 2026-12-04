import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseContainerCapacities, runEggnogDp } from './subsetSum';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type ContainerCountingPolicy,
  type EggnogTraceStep,
} from './types';

/** Parameterized PuzzleSolver for AoC 2015 Day 17 container subset-sum counting. */
export class EggnogContainerSolver
  implements Required<PuzzleSolver<string, string, EggnogTraceStep>>
{
  constructor(
    readonly policy: ContainerCountingPolicy,
    readonly targetLiters: number,
  ) {
    if (!Number.isInteger(targetLiters) || targetLiters < 0) {
      throw new RangeError(`targetLiters must be a non-negative integer, got ${targetLiters}`);
    }
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const capacities = parseContainerCapacities(input);
    const steps = runEggnogDp(capacities, this.targetLiters, 1);
    return String(this.policy.extractAnswer(steps[steps.length - 1]!.snapshot));
  }

  trace(input: string, options?: TraceOptions): readonly EggnogTraceStep[] {
    const capacities = parseContainerCapacities(input);
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return runEggnogDp(capacities, this.targetLiters, maxSteps);
  }
}
