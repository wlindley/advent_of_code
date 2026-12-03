import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseCoordinateField } from './parser';
import type { ChronalPolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type ChronalTraceFrame,
  type CoordinateField,
} from './types';

/** Reusable Advent of Code 2018 Day 6 solver parameterized by chronal policy. */
export class ChronalCoordinatesSolver
  implements Required<PuzzleSolver<CoordinateField, number, ChronalTraceFrame>>
{
  private readonly policy: ChronalPolicy;

  constructor(policy: ChronalPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): CoordinateField {
    return parseCoordinateField(raw);
  }

  solve(field: CoordinateField): number {
    return this.policy.solve(field);
  }

  trace(field: CoordinateField, options?: TraceOptions): readonly ChronalTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(field, limit);
  }
}
