import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { countLitAfterGenerations, parseLightGrid, simulateYardLife } from './automaton';
import { DEFAULT_MAX_TRACE_STEPS, type CornerPolicy, type YardTraceStep } from './types';

/** Reusable Day 18 solver parameterized by corner policy and generation count. */
export class YardLifeSolver implements Required<PuzzleSolver<string, string, YardTraceStep>> {
  constructor(
    readonly policy: CornerPolicy,
    readonly generations: number,
  ) {
    if (!Number.isInteger(generations) || generations < 0) {
      throw new RangeError(`generations must be a non-negative integer, got ${generations}`);
    }
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    return String(countLitAfterGenerations(parseLightGrid(input), this.generations, this.policy));
  }

  trace(input: string, options?: TraceOptions): readonly YardTraceStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return simulateYardLife(parseLightGrid(input), this.generations, this.policy, maxSteps);
  }
}
