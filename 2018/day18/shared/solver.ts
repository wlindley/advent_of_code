import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { evolveLumberArea, traceLumberArea } from './automaton';
import { parseLumberArea } from './parser';
import type { LumberPolicy } from './policy';
import { DEFAULT_MAX_TRACE_STEPS, LumberArea, type LumberMode, type LumberTraceFrame } from './types';

/** Policy-parameterized solver for AoC 2018 Day 18 ("Settlers of The North Pole"). */
export class LumberSolver implements Required<PuzzleSolver<LumberArea, number, LumberTraceFrame>> {
  readonly #policy: LumberPolicy;

  constructor(policy: LumberPolicy) {
    this.#policy = policy;
  }

  get mode(): LumberMode {
    return this.#policy.mode;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  get targetMinutes(): number {
    return this.#policy.targetMinutes;
  }

  parse(raw: string): LumberArea {
    return parseLumberArea(raw);
  }

  solve(input: LumberArea): number {
    return evolveLumberArea(
      input,
      this.#policy.targetMinutes,
      this.#policy.maxSimulationSteps,
    ).finalArea.resourceValue;
  }

  trace(input: LumberArea, options?: TraceOptions): readonly LumberTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceLumberArea(input, this.#policy, maxSteps);
  }
}
