import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parsePlantSpec } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, type MedicineStrategy, type PlantSpec } from './types';

/** Reusable Advent of Code 2015 Day 19 solver parameterized by strategy. */
export class MedicineSolver<TStep> implements Required<PuzzleSolver<PlantSpec, string, TStep>> {
  readonly strategy: MedicineStrategy<TStep>;

  constructor(strategy: MedicineStrategy<TStep>) {
    this.strategy = strategy;
    Object.freeze(this);
  }

  parse(raw: string): PlantSpec {
    return parsePlantSpec(raw);
  }

  solve(input: PlantSpec): string {
    return this.strategy.solve(input);
  }

  trace(input: PlantSpec, options?: TraceOptions): readonly TStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.strategy.trace(input, limit);
  }
}
