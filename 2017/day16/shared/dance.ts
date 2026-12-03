import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { runDances } from './algebra';
import { parseDanceMoves } from './parser';
import { traceBillionDances, traceSingleDance } from './trace';
import {
  BILLION_DANCES,
  DEFAULT_DANCER_COUNT,
  DEFAULT_MAX_TRACE_STEPS,
  type DanceMode,
  type DanceMove,
  type DanceTraceFrame,
} from './types';

export { compileDance, composePerm, formatLineup, powPerm, runDances } from './algebra';

export interface DancePolicy {
  readonly mode: DanceMode;
  readonly repetitions: number;
  readonly dancerCount: number;
}

export const SINGLE_DANCE_POLICY: DancePolicy = Object.freeze({
  mode: 'single-dance',
  repetitions: 1,
  dancerCount: DEFAULT_DANCER_COUNT,
});

export const BILLION_DANCES_POLICY: DancePolicy = Object.freeze({
  mode: 'billion-dances',
  repetitions: BILLION_DANCES,
  dancerCount: DEFAULT_DANCER_COUNT,
});

/** Shared solver for AoC 2017 Day 16 Parts 1 and 2 via permutation exponentiation. */
export class PromenadeSolver implements PuzzleSolver<readonly DanceMove[], string, DanceTraceFrame> {
  private readonly policy: DancePolicy;

  constructor(policy: DancePolicy) {
    this.policy = policy;
  }

  get mode(): DanceMode {
    return this.policy.mode;
  }

  parse(raw: string): readonly DanceMove[] {
    return parseDanceMoves(raw);
  }

  solve(input: readonly DanceMove[]): string {
    return runDances(input, this.policy.dancerCount, this.policy.repetitions);
  }

  trace(input: readonly DanceMove[], options?: TraceOptions): readonly DanceTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    if (this.policy.mode === 'single-dance') {
      return traceSingleDance(input, this.policy.dancerCount, limit);
    }
    return traceBillionDances(input, this.policy.dancerCount, this.policy.repetitions, limit);
  }
}
