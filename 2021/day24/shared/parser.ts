import {
  type AluInstruction,
  type BinaryOpcode,
  type Operand,
  type Register,
  REGISTERS,
} from './alu';

const REGISTER_SET = new Set<string>(REGISTERS);
const BINARY_OPCODE_SET = new Set<string>(['add', 'mul', 'div', 'mod', 'eql']);
const INT_LITERAL_RE = /^-?\d+$/;

/** Immutable parsed ALU instruction sequence with dynamic length and input count. */
export class AluProgram {
  readonly instructions: readonly AluInstruction[];

  constructor(instructions: readonly AluInstruction[]) {
    if (instructions.length === 0) {
      throw new Error('ALU program must not be empty');
    }
    this.instructions = Object.freeze([...instructions]);
    Object.freeze(this);
  }

  get length(): number {
    return this.instructions.length;
  }

  get inputCount(): number {
    let count = 0;
    for (const inst of this.instructions) {
      if (inst.opcode === 'inp') count += 1;
    }
    return count;
  }
}

function parseRegister(token: string, lineNumber: number): Register {
  if (!REGISTER_SET.has(token)) {
    throw new Error(`Invalid target register "${token}" on line ${lineNumber}`);
  }
  return token as Register;
}

function parseOperand(token: string, lineNumber: number): Operand {
  if (REGISTER_SET.has(token)) {
    return Object.freeze({ kind: 'register', register: token as Register });
  }
  if (!INT_LITERAL_RE.test(token)) {
    throw new Error(`Invalid operand "${token}" on line ${lineNumber}`);
  }
  const value = Number(token) + 0;
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Operand literal "${token}" out of safe integer range on line ${lineNumber}`);
  }
  return Object.freeze({ kind: 'literal', value });
}

function parseLine(rawLine: string, lineNumber: number): AluInstruction {
  const tokens = rawLine.trim().split(/\s+/);
  const opcode = tokens[0]!;
  if (opcode === 'inp') {
    if (tokens.length !== 2) {
      throw new Error(`Expected 2 tokens for inp on line ${lineNumber}, got ${tokens.length}`);
    }
    return Object.freeze({ opcode: 'inp', target: parseRegister(tokens[1]!, lineNumber) });
  }
  if (!BINARY_OPCODE_SET.has(opcode)) {
    throw new Error(`Unknown ALU opcode "${opcode}" on line ${lineNumber}`);
  }
  if (tokens.length !== 3) {
    throw new Error(`Expected 3 tokens for ${opcode} on line ${lineNumber}, got ${tokens.length}`);
  }
  return Object.freeze({
    opcode: opcode as BinaryOpcode,
    target: parseRegister(tokens[1]!, lineNumber),
    operand: parseOperand(tokens[2]!, lineNumber),
  });
}

/** Parses textual Advent of Code ALU assembly into an immutable `AluProgram`. */
export function parseAluProgram(raw: string): AluProgram {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const instructions: AluInstruction[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    instructions.push(parseLine(trimmed, i + 1));
  }
  return new AluProgram(instructions);
}
