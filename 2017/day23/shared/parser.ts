import { detectCompositeLoop } from './accelerator';
import type { ArithOp, CoprocessorInstruction, CoprocessorProgram, Operand, RegisterName } from './types';

const REGISTER_RE = /^[a-h]$/;
const INTEGER_RE = /^-?\d+$/;
const ARITH_OPS: ReadonlySet<string> = new Set<ArithOp>(['set', 'sub', 'mul']);

/** Formats an operand back to canonical Coprocessor assembly syntax. */
export function formatOperand(operand: Operand): string {
  return operand.kind === 'reg' ? operand.name : operand.value.toString();
}

/** Formats an instruction back to canonical Coprocessor assembly syntax. */
export function formatInstruction(instr: CoprocessorInstruction): string {
  if (instr.op === 'jnz') {
    return `jnz ${formatOperand(instr.cond)} ${formatOperand(instr.offset)}`;
  }
  return `${instr.op} ${instr.reg} ${formatOperand(instr.rhs)}`;
}

function parseRegister(token: string, lineNumber: number): RegisterName {
  if (!REGISTER_RE.test(token)) {
    throw new Error(`Line ${lineNumber}: expected register [a-h], got "${token}"`);
  }
  return token as RegisterName;
}

function parseOperand(token: string, lineNumber: number): Operand {
  if (REGISTER_RE.test(token)) {
    return Object.freeze({ kind: 'reg', name: token as RegisterName });
  }
  if (INTEGER_RE.test(token)) {
    return Object.freeze({ kind: 'imm', value: BigInt(token) });
  }
  throw new Error(`Line ${lineNumber}: invalid operand "${token}"`);
}

function parseInstructionLine(line: string, lineNumber: number): CoprocessorInstruction {
  const parts = line.split(/\s+/);
  if (parts.length !== 3) {
    throw new Error(`Line ${lineNumber}: expected 3 tokens, got ${parts.length}`);
  }
  const [op, arg1, arg2] = parts as [string, string, string];
  if (op === 'jnz') {
    return Object.freeze({
      op: 'jnz',
      cond: parseOperand(arg1, lineNumber),
      offset: parseOperand(arg2, lineNumber),
    });
  }
  if (!ARITH_OPS.has(op)) {
    throw new Error(`Line ${lineNumber}: unknown opcode "${op}"`);
  }
  return Object.freeze({
    op: op as ArithOp,
    reg: parseRegister(arg1, lineNumber),
    rhs: parseOperand(arg2, lineNumber),
  });
}

/** Parses raw Coprocessor assembly text and detects any O(b^2) composite-check loop. */
export function parseCoprocessorProgram(raw: string): CoprocessorProgram {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Coprocessor input is empty');
  }
  const instructions = Object.freeze(lines.map((line, index) => parseInstructionLine(line, index + 1)));
  const formattedLines = Object.freeze(instructions.map(formatInstruction));
  const compositeLoop = detectCompositeLoop(instructions, formattedLines);
  return Object.freeze({ instructions, formattedLines, compositeLoop });
}
