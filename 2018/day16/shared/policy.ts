import { countAmbiguousSamples, deduceOpcodeMap, executeTestProgram } from './classifier';
import { buildProgramTrace, buildSampleTrace } from './trace';
import {
  ClassificationInput,
  ClassificationTraceFrame,
  PART1_MIN_MATCHES,
  type ClassificationMode,
} from './types';

export interface ClassificationPolicy {
  readonly mode: ClassificationMode;
  readonly label: string;
  solve(input: ClassificationInput): number;
  trace(input: ClassificationInput, maxSteps: number): readonly ClassificationTraceFrame[];
}

/** Part 1 policy: count samples compatible with >= 3 distinct wrist-device opcodes. */
export const AMBIGUOUS_SAMPLES_POLICY: ClassificationPolicy = {
  mode: 'count-ambiguous',
  label: 'Ambiguous Samples (>= 3)',
  solve(input: ClassificationInput): number {
    return countAmbiguousSamples(input.samples, PART1_MIN_MATCHES);
  },
  trace(input: ClassificationInput, maxSteps: number): readonly ClassificationTraceFrame[] {
    return buildSampleTrace(input, maxSteps);
  },
};

/** Part 2 policy: deduce full 16-opcode bijection and run the test program returning R0. */
export const RUN_PROGRAM_POLICY: ClassificationPolicy = {
  mode: 'run-program',
  label: 'Deduce & Run Program (R0)',
  solve(input: ClassificationInput): number {
    const opcodeMap = deduceOpcodeMap(input.samples);
    return executeTestProgram(input.program, opcodeMap)[0];
  },
  trace(input: ClassificationInput, maxSteps: number): readonly ClassificationTraceFrame[] {
    return buildProgramTrace(input, maxSteps);
  },
};
