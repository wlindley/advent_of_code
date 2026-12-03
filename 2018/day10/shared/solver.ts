import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseStarField } from './parser';
import type { StarsMode, StarsPolicy } from './policy';
import { DEFAULT_MAX_TRACE_STEPS, type StarField, type StarTraceFrame } from './types';

/** Reusable Advent of Code 2018 Day 10 solver parameterized by message vs. seconds policy. */
export class StarsAlignSolver<TAnswer>
  implements Required<PuzzleSolver<StarField, TAnswer, StarTraceFrame>>
{
  private readonly policy: StarsPolicy<TAnswer>;

  constructor(policy: StarsPolicy<TAnswer>) {
    this.policy = policy;
    Object.freeze(this);
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  get mode(): StarsMode {
    return this.policy.id;
  }

  parse(raw: string): StarField {
    return parseStarField(raw);
  }

  solve(field: StarField): TAnswer {
    return this.policy.solve(field);
  }

  trace(field: StarField, options?: TraceOptions): readonly StarTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(field, limit);
  }
}
