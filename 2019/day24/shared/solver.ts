import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseErisGrid } from './parser';
import type { ErisPolicy } from './policy';
import { DEFAULT_MAX_TRACE_STEPS, type ErisGrid, type ErisTraceFrame } from './types';

/** Shared Planet of Discord solver parameterized by an Eris simulation policy. */
export class PlanetOfDiscordSolver
  implements Required<PuzzleSolver<ErisGrid, number, ErisTraceFrame>>
{
  readonly policy: ErisPolicy;

  constructor(policy: ErisPolicy) {
    this.policy = policy;
  }

  parse(raw: string): ErisGrid {
    return parseErisGrid(raw);
  }

  solve(grid: ErisGrid): number {
    return this.policy.solve(grid);
  }

  trace(grid: ErisGrid, options?: TraceOptions): readonly ErisTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(grid, maxSteps);
  }
}
