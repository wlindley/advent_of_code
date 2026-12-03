import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { playMarbleGame, traceMarbleGame } from './marbleGame';
import { parseMarbleGameSpec } from './parser';
import type { MarblePolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type MarbleGameSpec,
  type MarbleMode,
  type MarbleTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 9 solver parameterized by marble-count policy. */
export class MarbleManiaSolver
  implements Required<PuzzleSolver<MarbleGameSpec, number, MarbleTraceFrame>>
{
  private readonly policy: MarblePolicy;

  constructor(policy: MarblePolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  get mode(): MarbleMode {
    return this.policy.id;
  }

  parse(raw: string): MarbleGameSpec {
    return parseMarbleGameSpec(raw);
  }

  solve(spec: MarbleGameSpec): number {
    return playMarbleGame(spec.players, spec.lastMarble * this.policy.multiplier);
  }

  trace(spec: MarbleGameSpec, options?: TraceOptions): readonly MarbleTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return traceMarbleGame(spec.players, spec.lastMarble * this.policy.multiplier, limit);
  }
}
