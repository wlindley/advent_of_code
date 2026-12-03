import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseGroundScan } from './parser';
import type { ReservoirPolicy } from './policy';
import { simulateReservoir, traceReservoir } from './simulation';
import {
  DEFAULT_MAX_TRACE_STEPS,
  GroundScan,
  ReservoirTraceFrame,
  type ReservoirMode,
} from './types';

/** Policy-parameterized solver for AoC 2018 Day 17 ("Reservoir Research"). */
export class ReservoirSolver implements Required<PuzzleSolver<GroundScan, number, ReservoirTraceFrame>> {
  readonly #policy: ReservoirPolicy;

  constructor(policy: ReservoirPolicy) {
    this.#policy = policy;
  }

  get mode(): ReservoirMode {
    return this.#policy.mode;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  parse(raw: string): GroundScan {
    return parseGroundScan(raw);
  }

  solve(input: GroundScan): number {
    return this.#policy.extractAnswer(simulateReservoir(input));
  }

  trace(input: GroundScan, options?: TraceOptions): readonly ReservoirTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceReservoir(input, this.#policy, maxSteps);
  }
}
