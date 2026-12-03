export { ARITH_OPS, DuetVm, type DuetIoHandler } from './machine';
export { formatInstruction, formatOperand, parseDuetProgram } from './parser';
export {
  DUAL_CHANNEL_POLICY,
  DuetSolver,
  SOUND_RECOVERY_POLICY,
  type DuetExecutionPolicy,
} from './policies';
export { FifoQueue } from './queue';
export {
  runDualChannel,
  runSoundRecovery,
  syncDualWait,
  type DualStepCallback,
  type SoundStepCallback,
} from './runner';
export {
  DEFAULT_MAX_INSTRUCTIONS,
  DEFAULT_MAX_TRACE_STEPS,
  QUEUE_PREVIEW_LIMIT,
  type BinaryArithOp,
  type DualScheduleMode,
  type DuetInstruction,
  type DuetMode,
  type DuetProgram,
  type DuetTraceFrame,
  type Operand,
  type RegisterName,
  type VmSnapshot,
  type VmStatus,
} from './types';
