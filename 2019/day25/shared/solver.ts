import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseIntcodeProgram, type IntcodeProgram } from '../../shared/intcode';
import { exploreAndUnlock } from './explorer';
import { DEFAULT_MAX_TRACE_STEPS, type CryostasisTraceFrame } from './types';

/** General Intcode ASCII explorer and Gray-code weight solver for 2019 Day 25. */
export const solver: Required<PuzzleSolver<IntcodeProgram, string, CryostasisTraceFrame>> = {
  parse(raw: string): IntcodeProgram {
    return parseIntcodeProgram(raw);
  },

  solve(program: IntcodeProgram): string {
    return exploreAndUnlock(program, {
      recordTrace: false,
      maxTraceSteps: DEFAULT_MAX_TRACE_STEPS,
    }).password;
  },

  trace(program: IntcodeProgram, options?: TraceOptions): readonly CryostasisTraceFrame[] {
    const maxTraceSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return exploreAndUnlock(program, {
      recordTrace: true,
      maxTraceSteps,
    }).frames;
  },
};
