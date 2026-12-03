import {
  REGISTER_NAMES,
  type AssembunnyInstruction,
  type Opcode,
  type Operand,
  type RegisterName,
} from './types';

const OPCODE_ARITY: ReadonlyMap<string, 1 | 2> = new Map<string, 1 | 2>([
  ['cpy', 2],
  ['inc', 1],
  ['dec', 1],
  ['jnz', 2],
  ['tgl', 1],
  ['out', 1],
]);

const REGISTER_SET: ReadonlySet<string> = new Set<string>(REGISTER_NAMES);
const SIGNED_INT_RE = /^-?\d+$/;

function parseOperand(token: string, lineNo: number): Operand {
  if (REGISTER_SET.has(token)) {
    return Object.freeze({ kind: 'reg', reg: token as RegisterName });
  }
  if (SIGNED_INT_RE.test(token)) {
    const value = Number(token);
    if (!Number.isSafeInteger(value)) {
      throw new RangeError(`Unsafe integer literal "${token}" at line ${lineNo}`);
    }
    return Object.freeze({ kind: 'lit', value });
  }
  throw new Error(`Invalid operand "${token}" at line ${lineNo}`);
}

function validateStaticDestinations(
  op: Opcode,
  arg1: Operand,
  arg2: Operand | null,
  lineNo: number,
): void {
  if (op === 'cpy' && arg2 !== null && arg2.kind !== 'reg') {
    throw new Error(`cpy destination must be a register at line ${lineNo}`);
  }
  if ((op === 'inc' || op === 'dec') && arg1.kind !== 'reg') {
    throw new Error(`${op} operand must be a register at line ${lineNo}`);
  }
}

function parseInstructionLine(rawLine: string, index: number): AssembunnyInstruction {
  const lineNo = index + 1;
  const trimmed = rawLine.trim();
  if (trimmed.length === 0) {
    throw new Error(`Unexpected blank line at line ${lineNo}`);
  }
  const tokens = trimmed.split(/\s+/);
  const opToken = tokens[0]!;
  const arity = OPCODE_ARITY.get(opToken);
  if (arity === undefined) {
    throw new Error(`Unknown opcode "${opToken}" at line ${lineNo}`);
  }
  if (tokens.length !== 1 + arity) {
    throw new Error(`Expected ${arity} operand(s) for ${opToken} at line ${lineNo}`);
  }
  const op = opToken as Opcode;
  const arg1 = parseOperand(tokens[1]!, lineNo);
  const arg2 = arity === 2 ? parseOperand(tokens[2]!, lineNo) : null;
  validateStaticDestinations(op, arg1, arg2, lineNo);
  return Object.freeze({ op, arg1, arg2 });
}

function formatOperand(operand: Operand): string {
  return operand.kind === 'reg' ? operand.reg : String(operand.value);
}

/** Formats a parsed Assembunny instruction back into canonical assembly text. */
export function formatInstruction(inst: AssembunnyInstruction): string {
  const first = formatOperand(inst.arg1);
  return inst.arg2 === null ? `${inst.op} ${first}` : `${inst.op} ${first} ${formatOperand(inst.arg2)}`;
}

/** Parses raw Assembunny source lines into an immutable instruction array. */
export function parseAssembunnyProgram(rawInput: string): readonly AssembunnyInstruction[] {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    throw new Error('Assembunny program must not be empty');
  }
  const lines = trimmed.split(/\r?\n/);
  const instructions: AssembunnyInstruction[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    instructions.push(parseInstructionLine(lines[i]!, i));
  }
  return Object.freeze(instructions);
}
