export {
  OPCODE_NAMES,
  OPCODE_SPECS,
  applyInstructionInPlace,
  isOpcodeName,
  tryExecuteInstruction,
  type OpcodeName,
  type OpcodeSpec,
} from './opcodes';
export { IpProgram, SymbolicInstruction, parseIpProgram, stepIpProgram } from './program';
