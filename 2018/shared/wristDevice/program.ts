import { applyInstructionInPlace, isOpcodeName, type OpcodeName } from './opcodes';

const IP_HEADER_RE = /^#ip\s+(\d+)$/;
const INSTRUCTION_RE = /^([a-z]{4})\s+(-?\d+)\s+(-?\d+)\s+(-?\d+)$/;

/** Immutable decoded symbolic instruction for `#ip` wrist-device programs. */
export class SymbolicInstruction {
  readonly op: OpcodeName;
  readonly a: number;
  readonly b: number;
  readonly c: number;

  constructor(op: OpcodeName, a: number, b: number, c: number) {
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || !Number.isSafeInteger(c)) {
      throw new RangeError(`Instruction operands must be safe integers, got (${a}, ${b}, ${c})`);
    }
    this.op = op;
    this.a = a;
    this.b = b;
    this.c = c;
    Object.freeze(this);
  }
}

/** Immutable `#ip`-bound wrist-device program shared across 2018 Days 19 and 21. */
export class IpProgram {
  readonly ipRegister: number;
  readonly instructions: readonly SymbolicInstruction[];
  readonly registerCount: number;

  constructor(ipRegister: number, instructions: readonly SymbolicInstruction[], registerCount: number) {
    if (!Number.isInteger(registerCount) || registerCount < 1) {
      throw new RangeError(`registerCount must be a positive integer, got ${registerCount}`);
    }
    if (!Number.isInteger(ipRegister) || ipRegister < 0 || ipRegister >= registerCount) {
      throw new RangeError(`ipRegister ${ipRegister} out of bounds for ${registerCount} registers`);
    }
    this.ipRegister = ipRegister;
    this.instructions = Object.freeze(instructions.slice());
    this.registerCount = registerCount;
    Object.freeze(this);
  }

  get length(): number {
    return this.instructions.length;
  }
}

function parseInstructionLine(line: string, lineNumber: number): SymbolicInstruction {
  const match = INSTRUCTION_RE.exec(line);
  if (!match) {
    throw new SyntaxError(`Invalid instruction at line ${lineNumber}: "${line}"`);
  }
  const op = match[1]!;
  if (!isOpcodeName(op)) {
    throw new SyntaxError(`Unknown opcode "${op}" at line ${lineNumber}`);
  }
  return new SymbolicInstruction(op, Number(match[2]), Number(match[3]), Number(match[4]));
}

/** Parses an `#ip <r>` wrist-device program with strict syntax and register-count validation. */
export function parseIpProgram(raw: string, registerCount: number): IpProgram {
  if (!Number.isInteger(registerCount) || registerCount < 1) {
    throw new RangeError(`registerCount must be a positive integer, got ${registerCount}`);
  }
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new SyntaxError('Program is empty');
  }
  const headerMatch = IP_HEADER_RE.exec(lines[0]!);
  if (!headerMatch) {
    throw new SyntaxError(`Expected "#ip <register>" header, got "${lines[0]}"`);
  }
  const ipRegister = Number(headerMatch[1]);
  if (ipRegister < 0 || ipRegister >= registerCount) {
    throw new RangeError(`#ip register ${ipRegister} out of bounds for ${registerCount} registers`);
  }
  if (lines.length < 2) {
    throw new SyntaxError('Program contains no instructions');
  }
  const instructions = lines.slice(1).map((line, idx) => parseInstructionLine(line, idx + 2));
  return new IpProgram(ipRegister, instructions, registerCount);
}

/**
 * Executes a single instruction cycle of an `#ip`-bound program.
 * Halted `ip` values outside `0..program.length - 1` return `ip` unchanged.
 */
export function stepIpProgram(program: IpProgram, regs: number[], ip: number): number {
  if (regs.length !== program.registerCount) {
    throw new RangeError(`Expected ${program.registerCount} registers, got ${regs.length}`);
  }
  if (ip < 0 || ip >= program.length) {
    return ip;
  }
  const inst = program.instructions[ip]!;
  regs[program.ipRegister] = ip;
  applyInstructionInPlace(inst.op, inst.a, inst.b, inst.c, regs);
  return regs[program.ipRegister]! + 1;
}
