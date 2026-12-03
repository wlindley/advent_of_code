import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { IpProgram, parseIpProgram } from '../../shared/wristDevice';
import { runFlowProgram, traceFlowProgram } from './executor';
import type { FlowPolicy } from './policy';
import { DEFAULT_MAX_TRACE_STEPS, REGISTER_COUNT, type FlowMode, type FlowTraceFrame } from './types';

/** Policy-parameterized solver for AoC 2018 Day 19 ("Go With The Flow"). */
export class FlowSolver implements Required<PuzzleSolver<IpProgram, number, FlowTraceFrame>> {
  readonly #policy: FlowPolicy;

  constructor(policy: FlowPolicy) {
    this.#policy = policy;
  }

  get mode(): FlowMode {
    return this.#policy.mode;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  parse(raw: string): IpProgram {
    return parseIpProgram(raw, REGISTER_COUNT);
  }

  solve(input: IpProgram): number {
    return runFlowProgram(input, this.#policy.initialR0, true, this.#policy.maxSteps).finalRegs[0]!;
  }

  trace(input: IpProgram, options?: TraceOptions): readonly FlowTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceFlowProgram(input, this.#policy.initialR0, this.#policy.mode, maxSteps);
  }
}
