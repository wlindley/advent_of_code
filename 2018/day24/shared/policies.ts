import type { PuzzleSolver, TraceOptions } from '../../../shared/core';
import { findMinimumBoost, simulateBattle } from './combat';
import { parseCombatGroups } from './parser';
import { traceMinimumBoost, traceUnboostedBattle } from './trace';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type CombatGroup,
  type CombatMode,
  type CombatTraceFrame,
} from './types';

/** Polymorphic puzzle policy shared across Day 24 Part 1 and Part 2. */
export interface CombatPolicy {
  readonly mode: CombatMode;
  readonly label: string;
  solve(groups: readonly CombatGroup[]): string;
  trace(groups: readonly CombatGroup[], maxSteps: number): readonly CombatTraceFrame[];
}

/** Part 1 policy: simulate unboosted combat until one army wins or stalemates. */
export const UNBOOSTED_BATTLE_POLICY: CombatPolicy = Object.freeze<CombatPolicy>({
  mode: 'unboosted-battle',
  label: 'Unboosted Combat',
  solve: (groups) => String(simulateBattle(groups, 0).winningUnits),
  trace: traceUnboostedBattle,
});

/** Part 2 policy: find the minimum immune-system damage boost guaranteeing victory. */
export const MINIMUM_BOOST_POLICY: CombatPolicy = Object.freeze<CombatPolicy>({
  mode: 'minimum-boost',
  label: 'Minimum Winning Boost',
  solve: (groups) => String(findMinimumBoost(groups).battle.winningUnits),
  trace: traceMinimumBoost,
});

/** Policy-parameterized solver for AoC 2018 Day 24 ("Immune System Simulator 20XX"). */
export class ImmuneSystemSolver
  implements Required<PuzzleSolver<readonly CombatGroup[], string, CombatTraceFrame>>
{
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

  parse(raw: string): readonly CombatGroup[] {
    return parseCombatGroups(raw);
  }

  solve(parsed: readonly CombatGroup[]): string {
    return this.#policy.solve(parsed);
  }

  trace(parsed: readonly CombatGroup[], options?: TraceOptions): readonly CombatTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return this.#policy.trace(parsed, maxSteps);
  }
}
