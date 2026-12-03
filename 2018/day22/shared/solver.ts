import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseCaveSpec } from './parser';
import type { MazePolicy, MazeTraceFrame } from './policy';
import { CaveSpec, DEFAULT_MAX_TRACE_STEPS, type MazeMode } from './types';

/** Policy-parameterized solver for AoC 2018 Day 22 ("Mode Maze"). */
export class ModeMazeSolver implements Required<PuzzleSolver<CaveSpec, number, MazeTraceFrame>> {
  readonly #policy: MazePolicy;

  constructor(policy: MazePolicy) {
    this.#policy = policy;
  }

  get mode(): MazeMode {
    return this.#policy.mode;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  parse(raw: string): CaveSpec {
    return parseCaveSpec(raw);
  }

  solve(input: CaveSpec): number {
    return this.#policy.solve(input);
  }

  trace(input: CaveSpec, options?: TraceOptions): readonly MazeTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.#policy.trace(input, maxSteps);
  }
}
