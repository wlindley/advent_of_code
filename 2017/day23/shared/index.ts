export {
  buildCompositeLoopTemplate,
  detectCompositeLoop,
  findSmallestFactor,
} from './accelerator';
export { ARITH_EVAL, CoprocessorVm, runToHalt, type StepOutcome } from './machine';
export { formatInstruction, formatOperand, parseCoprocessorProgram } from './parser';
export {
  CoprocessorSolver,
  DEBUG_MUL_COUNT_POLICY,
  RELEASE_H_VALUE_POLICY,
  type CoprocessorPolicy,
} from './policies';
export {
  DEFAULT_MAX_TRACE_STEPS,
  DEFAULT_MAX_VM_STEPS,
  RECENT_CHECKS_LIMIT,
  REGISTER_NAMES,
  type ArithOp,
  type CompositeLoopPattern,
  type CoprocessorInstruction,
  type CoprocessorMode,
  type CoprocessorProgram,
  type CoprocessorTraceFrame,
  type FactorCheckRecord,
  type Operand,
  type RegisterName,
} from './types';
