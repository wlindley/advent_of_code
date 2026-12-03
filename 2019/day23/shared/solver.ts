import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseIntcodeProgram, type IntcodeProgram } from '../../shared/intcode';
import { simulateNetwork } from './network';
import {
  DEFAULT_MAX_ROUNDS,
  DEFAULT_MAX_TRACE_STEPS,
  type NetworkPolicy,
  type NetworkTraceFrame,
} from './types';

/** Shared Category Six solver parameterized by a NAT termination policy. */
export class CategorySixSolver
  implements Required<PuzzleSolver<IntcodeProgram, bigint, NetworkTraceFrame>>
{
  readonly policy: NetworkPolicy;

  constructor(policy: NetworkPolicy) {
    this.policy = policy;
  }

  parse(raw: string): IntcodeProgram {
    return parseIntcodeProgram(raw);
  }

  solve(program: IntcodeProgram): bigint {
    return simulateNetwork(program, this.policy, {
      maxRounds: DEFAULT_MAX_ROUNDS,
      maxTraceSteps: DEFAULT_MAX_TRACE_STEPS,
      recordTrace: false,
    }).answer;
  }

  trace(program: IntcodeProgram, options?: TraceOptions): readonly NetworkTraceFrame[] {
    const maxTraceSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return simulateNetwork(program, this.policy, {
      maxRounds: DEFAULT_MAX_ROUNDS,
      maxTraceSteps,
      recordTrace: true,
    }).frames;
  }
}
