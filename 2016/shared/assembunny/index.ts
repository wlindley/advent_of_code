export { formatInstruction, parseAssembunnyProgram } from './parser';
export { tryPeepholeStep, type PeepholeHit } from './peephole';
export {
  REGISTER_INDEX,
  REGISTER_NAMES,
  type AssembunnyInstruction,
  type AssembunnyOutputCallback,
  type AssembunnyRunOptions,
  type AssembunnyRunResult,
  type AssembunnyTraceFrame,
  type Opcode,
  type Operand,
  type RegisterName,
  type RegisterState,
} from './types';
export { runAssembunny, traceAssembunny } from './vm';
