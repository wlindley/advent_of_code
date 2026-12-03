import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { CaveMap, CombatTraceFrame, DEFAULT_MAX_TRACE_STEPS, type CombatMode } from './model';
import { parseCaveMap } from './parser';
import type { CombatPolicy } from './policy';

/** Policy-parameterized solver for AoC 2018 Day 15 ("Beverage Bandits"). */
export class BeverageBanditsSolver implements Required<PuzzleSolver<CaveMap, number, CombatTraceFrame>> {
  readonly #policy: CombatPolicy;

  constructor(policy: CombatPolicy) {
    this.#policy = policy;
  }

  get mode(): CombatMode {
    return this.#policy.mode;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  parse(raw: string): CaveMap {
    return parseCaveMap(raw);
  }

  solve(input: CaveMap): number {
    return this.#policy.solve(input).battle.outcome;
  }

  trace(input: CaveMap, options?: TraceOptions): readonly CombatTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.#policy.trace(input, maxSteps);
  }
}
