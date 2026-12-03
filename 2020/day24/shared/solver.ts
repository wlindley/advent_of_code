import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { simulateLobbyFloor } from './engine';
import { parseLobbyPlan, type LobbyPlan } from './hex';
import type { LobbyPolicy } from './policies';
import { DEFAULT_MAX_TRACE_STEPS, type LobbyTraceFrame } from './trace';

/** Shared PuzzleSolver adapter binding a LobbyPolicy to the hex-floor simulation engine. */
export class LobbyLayoutSolver implements PuzzleSolver<LobbyPlan, number, LobbyTraceFrame> {
  readonly policy: LobbyPolicy;

  constructor(policy: LobbyPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): LobbyPlan {
    return parseLobbyPlan(raw);
  }

  solve(input: LobbyPlan): number {
    return simulateLobbyFloor(input, this.policy.days);
  }

  trace(input: LobbyPlan, options?: TraceOptions): readonly LobbyTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(input, maxSteps);
  }
}
