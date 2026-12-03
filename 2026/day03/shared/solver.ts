import type { PuzzleSolver, TraceOptions } from '../../../shared/core';
import { parseForestGrid } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  traceForestDetection,
  type ForestShapePolicy,
  type ForestTraceFrame,
} from './policy';
import type { ForestGrid } from './types';

/** Reusable Day 3 solver parameterized by a `ForestShapePolicy`. */
export class FoggyForestSolver
  implements Required<PuzzleSolver<ForestGrid, number, ForestTraceFrame>>
{
  private readonly policy: ForestShapePolicy;

  constructor(policy: ForestShapePolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): ForestGrid {
    return parseForestGrid(raw);
  }

  solve(grid: ForestGrid): number {
    return this.policy.count(grid);
  }

  trace(grid: ForestGrid, options?: TraceOptions): readonly ForestTraceFrame[] {
    const maxSteps =
      options !== undefined && options.maxSteps !== undefined
        ? options.maxSteps
        : DEFAULT_MAX_TRACE_STEPS;
    return traceForestDetection(grid, this.policy, maxSteps);
  }
}
