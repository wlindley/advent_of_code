import type { ComparisonOp, RegisterInstruction, RegisterOp } from './types';

const INSTRUCTION_RE =
  /^([a-z]+)\s+(inc|dec)\s+(-?\d+)\s+if\s+([a-z]+)\s+(>=|<=|==|!=|>|<)\s+(-?\d+)$/;

function parseSafeInt(token: string, label: string): number {
  // Adding 0 normalizes "-0" to canonical 0 before safe-integer validation.
  const value = Number(token) + 0;
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} must be a safe integer, got "${token}"`);
  }
  return value;
}

/** Parses Advent of Code 2017 Day 8 register-instruction lines into frozen objects. */
export function parseRegisterProgram(raw: string): readonly RegisterInstruction[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) throw new Error('Input must contain at least one instruction');
  return Object.freeze(
    lines.map((line, index) => {
      const match = INSTRUCTION_RE.exec(line);
      if (match === null) throw new SyntaxError(`Invalid instruction at line ${index + 1}: "${line}"`);
      return Object.freeze({
        index,
        target: match[1]!,
        op: match[2] as RegisterOp,
        amount: parseSafeInt(match[3]!, `Amount on line ${index + 1}`),
        condReg: match[4]!,
        condOp: match[5] as ComparisonOp,
        condValue: parseSafeInt(match[6]!, `Condition value on line ${index + 1}`),
      });
    }),
  );
}
