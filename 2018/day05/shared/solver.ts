import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parsePolymerChain } from './parser';
import type { PolymerPolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type PolymerChain,
  type PolymerTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 5 solver parameterized by reaction/optimization policy. */
export class PolymerSolver
  implements Required<PuzzleSolver<PolymerChain, number, PolymerTraceFrame>>
{
  private readonly policy: PolymerPolicy;

  constructor(policy: PolymerPolicy) {
    this.policy = policy;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): PolymerChain {
    return parsePolymerChain(raw);
  }

  solve(chain: PolymerChain): number {
    return this.policy.solve(chain);
  }

  trace(chain: PolymerChain, options?: TraceOptions): readonly PolymerTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(chain, limit);
  }
}
