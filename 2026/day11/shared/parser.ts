import type {
  ConditionOp,
  GuardCondition,
  OperationKind,
  WarehouseInstruction,
  WarehouseProgram,
} from './types';

const INSTRUCTION_RE = /^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc (<|>) (-?\d+))?$/;

function parseGuard(opToken: string | undefined, thresholdToken: string | undefined): GuardCondition | null {
  if (opToken === undefined) return null;
  return Object.freeze({ op: opToken as ConditionOp, threshold: BigInt(thresholdToken!) });
}

/** Parses one assembly instruction line into an immutable WarehouseInstruction. */
export function parseInstruction(rawLine: string, index: number): WarehouseInstruction {
  const trimmed = rawLine.trim();
  const match = trimmed.match(INSTRUCTION_RE);
  if (match === null) {
    throw new Error(`Invalid instruction at line ${index + 1}: "${trimmed}"`);
  }
  const isAdd = match[1] !== undefined;
  const kind: OperationKind = isAdd ? 'add' : 'reflect';
  const operand = BigInt((isAdd ? match[1] : match[2])!);
  return Object.freeze({
    index,
    kind,
    operand,
    guard: parseGuard(match[3], match[4]),
    raw: trimmed,
  });
}

/** Parses warehouse logistics source lines into an immutable WarehouseProgram. */
export function parseWarehouseProgram(rawInput: string): WarehouseProgram {
  const lines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) throw new Error('Warehouse program input cannot be empty');
  const instructions = lines.map((line, index) => parseInstruction(line, index));
  return Object.freeze({ instructions: Object.freeze(instructions) });
}
