import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseFabricPlan } from './parser';
import type { FabricPolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type FabricPlan,
  type FabricTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 3 solver parameterized by fabric claim policy. */
export class FabricSolver implements Required<PuzzleSolver<FabricPlan, number, FabricTraceFrame>> {
  private readonly policy: FabricPolicy;

  constructor(policy: FabricPolicy) {
    this.policy = policy;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): FabricPlan {
    return parseFabricPlan(raw);
  }

  solve(plan: FabricPlan): number {
    return this.policy.solve(plan);
  }

  trace(plan: FabricPlan, options?: TraceOptions): readonly FabricTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(plan, limit);
  }
}
