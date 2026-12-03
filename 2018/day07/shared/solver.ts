import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseAssemblyGraph } from './parser';
import type { AssemblyPolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type AssemblyGraph,
  type AssemblyTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 7 solver parameterized by assembly scheduling policy. */
export class AssemblySolver<TAnswer>
  implements Required<PuzzleSolver<AssemblyGraph, TAnswer, AssemblyTraceFrame>>
{
  private readonly policy: AssemblyPolicy<TAnswer>;

  constructor(policy: AssemblyPolicy<TAnswer>) {
    this.policy = policy;
    Object.freeze(this);
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): AssemblyGraph {
    return parseAssemblyGraph(raw);
  }

  solve(graph: AssemblyGraph): TAnswer {
    return this.policy.solve(graph);
  }

  trace(graph: AssemblyGraph, options?: TraceOptions): readonly AssemblyTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(graph, limit);
  }
}
