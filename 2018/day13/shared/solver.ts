import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseTrackMap } from './parser';
import type { CartPolicy } from './policy';
import { simulateMineCarts, traceMineCarts } from './simulation';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TrackMap,
  type CartSimulationMode,
  type CartSimulationResult,
  type CartTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 13 solver parameterized by collision policy. */
export class MineCartSolver
  implements Required<PuzzleSolver<TrackMap, string, CartTraceFrame>>
{
  private readonly policy: CartPolicy;

  constructor(policy: CartPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  get mode(): CartSimulationMode {
    return this.policy.mode;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): TrackMap {
    return parseTrackMap(raw);
  }

  solveDetailed(track: TrackMap): CartSimulationResult {
    return simulateMineCarts(track, this.policy.mode, this.policy.maxTicks);
  }

  solve(track: TrackMap): string {
    const { target } = this.solveDetailed(track);
    return `${target.x},${target.y}`;
  }

  trace(track: TrackMap, options?: TraceOptions): readonly CartTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return traceMineCarts(track, this.policy.mode, this.policy.maxTicks, limit);
  }
}
