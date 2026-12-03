export {
  ALL_OPCODES_MASK,
  buildCandidateMasks,
  countAmbiguousSamples,
  deduceOpcodeMap,
  executeTestProgram,
  matchingMaskForSample,
  matchingOpcodesForSample,
  peelNextOpcode,
} from './classifier';
export { parseClassificationInput } from './parser';
export {
  AMBIGUOUS_SAMPLES_POLICY,
  RUN_PROGRAM_POLICY,
  type ClassificationPolicy,
} from './policy';
export { ChronalClassificationSolver } from './solver';
export {
  ClassificationInput,
  ClassificationTraceFrame,
  DEFAULT_MAX_TRACE_STEPS,
  OPCODE_COUNT,
  OpcodeSample,
  PART1_MIN_MATCHES,
  RawInstruction,
  REGISTER_COUNT,
  type ClassificationMode,
  type RegisterTuple,
  type TraceFrameInit,
  type TracePhase,
} from './types';
