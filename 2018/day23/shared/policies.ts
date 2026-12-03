import type { PuzzleSolver, TraceOptions } from '../../../shared/core';
import {
  findOptimalTeleportPoint,
  findStrongestRange,
  traceOptimalPoint,
  traceStrongestRange,
} from './octree';
import { parseNanobots } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type Nanobot,
  type TeleportationMode,
  type TeleportationTraceFrame,
} from './types';

/** Polymorphic puzzle policy shared across Day 23 Part 1 and Part 2. */
export interface TeleportationPolicy {
  readonly mode: TeleportationMode;
  readonly label: string;
  solve(bots: readonly Nanobot[]): string;
  trace(bots: readonly Nanobot[], maxSteps: number): readonly TeleportationTraceFrame[];
}

/** Part 1 policy: count nanobots within L1 range of the strongest nanobot. */
export const STRONGEST_RANGE_POLICY: TeleportationPolicy = Object.freeze<TeleportationPolicy>({
  mode: 'strongest-range',
  label: 'Strongest Signal Range',
  solve: (bots) => String(findStrongestRange(bots).inRangeCount),
  trace: traceStrongestRange,
});

/** Part 2 policy: minimum origin distance among points in range of the most bots. */
export const OPTIMAL_POINT_POLICY: TeleportationPolicy = Object.freeze<TeleportationPolicy>({
  mode: 'optimal-point',
  label: 'Optimal Teleport Point',
  solve: (bots) => String(findOptimalTeleportPoint(bots).originDist),
  trace: traceOptimalPoint,
});

/** Policy-parameterized solver for AoC 2018 Day 23 ("Experimental Emergency Teleportation"). */
export class TeleportationSolver
  implements Required<PuzzleSolver<readonly Nanobot[], string, TeleportationTraceFrame>>
{
  readonly #policy: TeleportationPolicy;

  constructor(policy: TeleportationPolicy) {
    this.#policy = policy;
  }

  get mode(): TeleportationMode {
    return this.#policy.mode;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  parse(raw: string): readonly Nanobot[] {
    return parseNanobots(raw);
  }

  solve(parsed: readonly Nanobot[]): string {
    return this.#policy.solve(parsed);
  }

  trace(parsed: readonly Nanobot[], options?: TraceOptions): readonly TeleportationTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return this.#policy.trace(parsed, maxSteps);
  }
}
