import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { buildFacilityMap, traceFacilityWave } from './facility';
import { parseRouteRegex } from './parser';
import type { FacilityPolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  FacilityMap,
  type FacilityMode,
  type FacilityTraceFrame,
} from './types';

/** Policy-parameterized solver for AoC 2018 Day 20 ("A Regular Map"). */
export class RegularMapSolver implements Required<PuzzleSolver<FacilityMap, number, FacilityTraceFrame>> {
  readonly #policy: FacilityPolicy;

  constructor(policy: FacilityPolicy) {
    this.#policy = policy;
  }

  get mode(): FacilityMode {
    return this.#policy.mode;
  }

  get threshold(): number {
    return this.#policy.threshold;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  parse(raw: string): FacilityMap {
    return buildFacilityMap(parseRouteRegex(raw));
  }

  solve(input: FacilityMap): number {
    return this.#policy.solve(input);
  }

  trace(input: FacilityMap, options?: TraceOptions): readonly FacilityTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceFacilityWave(input, this.#policy, maxSteps);
  }
}
