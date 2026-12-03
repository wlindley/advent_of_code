import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseRecipeSpec } from './parser';
import type { ChocolatePolicy } from './policy';
import { traceRecipes } from './trace';
import {
  DEFAULT_MAX_TRACE_STEPS,
  RecipeSpec,
  type ChocolateMode,
  type RecipeTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 14 solver parameterized by scoreboard stopping policy. */
export class ChocolateChartsSolver
  implements Required<PuzzleSolver<RecipeSpec, string, RecipeTraceFrame>>
{
  private readonly policy: ChocolatePolicy;

  constructor(policy: ChocolatePolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  get mode(): ChocolateMode {
    return this.policy.mode;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): RecipeSpec {
    return parseRecipeSpec(raw);
  }

  solve(spec: RecipeSpec): string {
    return this.policy.solve(spec);
  }

  trace(spec: RecipeSpec, options?: TraceOptions): readonly RecipeTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return traceRecipes(spec, this.policy.mode, limit);
  }
}
