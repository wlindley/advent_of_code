import type {
  BinaryArithOp,
  DuetInstruction,
  DuetProgram,
  Operand,
  RegisterName,
} from './types';

const REGISTER_RE = /^[a-z]$/;
const INT_RE = /^-?\d+$/;

function assertArity(parts: readonly string[], expected: number, lineNo: number): void {
  if (parts.length !== expected) {
    throw new SyntaxError(`Line ${lineNo}: "${parts[0]!}" expects ${expected} tokens, got ${parts.length}`);
  }
}

function parseRegister(token: string, lineNo: number): RegisterName {
  if (!REGISTER_RE.test(token)) {
    throw new SyntaxError(`Line ${lineNo}: invalid register name "${token}"`);
  }
  return token;
}

function parseOperand(token: string, lineNo: number, regs: Set<RegisterName>): Operand {
  if (REGISTER_RE.test(token)) {
    regs.add(token);
    return Object.freeze({ kind: 'reg', name: token });
  }
  if (INT_RE.test(token)) {
    return Object.freeze({ kind: 'imm', value: BigInt(token) });
  }
  throw new SyntaxError(`Line ${lineNo}: invalid operand "${token}"`);
}

function parseBinaryArith(
  op: BinaryArithOp,
  parts: readonly string[],
  lineNo: number,
  regs: Set<RegisterName>,
): DuetInstruction {
  assertArity(parts, 3, lineNo);
  const reg = parseRegister(parts[1]!, lineNo);
  regs.add(reg);
  return Object.freeze({ op, reg, rhs: parseOperand(parts[2]!, lineNo, regs) });
}

function parseInstruction(line: string, index: number, regs: Set<RegisterName>): DuetInstruction {
  const lineNo = index + 1;
  const parts = line.split(/\s+/);
  const op = parts[0]!;
  switch (op) {
    case 'snd':
      assertArity(parts, 2, lineNo);
      return Object.freeze({ op: 'snd', value: parseOperand(parts[1]!, lineNo, regs) });
    case 'rcv':
      assertArity(parts, 2, lineNo);
      return Object.freeze({ op: 'rcv', target: parseOperand(parts[1]!, lineNo, regs) });
    case 'jgz':
      assertArity(parts, 3, lineNo);
      return Object.freeze({
        op: 'jgz',
        cond: parseOperand(parts[1]!, lineNo, regs),
        offset: parseOperand(parts[2]!, lineNo, regs),
      });
    case 'set':
    case 'add':
    case 'mul':
    case 'mod':
      return parseBinaryArith(op, parts, lineNo, regs);
    default:
      throw new SyntaxError(`Line ${lineNo}: unknown opcode "${op}"`);
  }
}

/** Parses AoC 2017 Day 18 assembly lines into a frozen program with sorted register names. */
export function parseDuetProgram(raw: string): DuetProgram {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Duet program cannot be empty');
  }
  const regs = new Set<RegisterName>();
  const instructions = Object.freeze(lines.map((line, index) => parseInstruction(line, index, regs)));
  const registers = Object.freeze([...regs].sort());
  return Object.freeze({ instructions, registers });
}

/** Formats a parsed operand back into assembly syntax. */
export function formatOperand(op: Operand): string {
  return op.kind === 'reg' ? op.name : op.value.toString();
}

/** Formats a parsed Duet instruction back into canonical assembly text. */
export function formatInstruction(instr: DuetInstruction): string {
  switch (instr.op) {
    case 'snd':
      return `snd ${formatOperand(instr.value)}`;
    case 'rcv':
      return `rcv ${formatOperand(instr.target)}`;
    case 'jgz':
      return `jgz ${formatOperand(instr.cond)} ${formatOperand(instr.offset)}`;
    case 'set':
    case 'add':
    case 'mul':
    case 'mod':
      return `${instr.op} ${instr.reg} ${formatOperand(instr.rhs)}`;
  }
}
