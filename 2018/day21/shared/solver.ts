import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { IpProgram, parseIpProgram } from '../../shared/wristDevice';
import { traceConversion } from './executor';
import type { ConversionPolicy } from './policy';
import { DEFAULT_MAX_TRACE_STEPS, REGISTER_COUNT, type ConversionMode, type ConversionTraceFrame } from './types';

/** Policy-parameterized solver for AoC 2018 Day 21 ("Chronal Conversion"). */
export class ChronalConversionSolver implements Required<PuzzleSolver<IpProgram, number, ConversionTraceFrame>> {
  readonly #policy: ConversionPolicy;

  constructor(policy: ConversionPolicy) {
    this.#policy = policy;
  }

  get mode(): ConversionMode {
    return this.#policy.mode;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  parse(raw: string): IpProgram {
    return parseIpProgram(raw, REGISTER_COUNT);
  }

  solve(input: IpProgram): number {
    return this.#policy.solve(input);
  }

  trace(input: IpProgram, options?: TraceOptions): readonly ConversionTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceConversion(input, this.#policy.mode, this.#policy.maxVmSteps, maxSteps);
  }
}
