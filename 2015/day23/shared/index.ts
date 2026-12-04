export {
  DEFAULT_MAX_EXEC_STEPS,
  ONE_INIT_POLICY,
  ZERO_INIT_POLICY,
  parseProgram,
} from './parser';
export {
  DEFAULT_MAX_TRACE_STEPS,
  TuringLockSolver,
  executeProgram,
  simulateProgramTrace,
  stepInstruction,
  type StepOutcome,
} from './vm';
export type {
  ExecutionResult,
  ExecutionTraceFrame,
  Instruction,
  Opcode,
  RegisterFile,
  RegisterInitPolicy,
  RegisterName,
} from './types';
