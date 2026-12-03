import type { ScreenInstruction } from './types';

const RECT_PATTERN = /^rect (\d+)x(\d+)$/;
const ROTATE_ROW_PATTERN = /^rotate row y=(\d+) by (\d+)$/;
const ROTATE_COL_PATTERN = /^rotate column x=(\d+) by (\d+)$/;

function parseNonNegativeInt(raw: string, label: string, lineNumber: number): number {
  const value = Number(raw);
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} out of safe integer range at line ${lineNumber}: ${raw}`);
  }
  return value;
}

function parsePositiveInt(raw: string, label: string, lineNumber: number): number {
  const value = parseNonNegativeInt(raw, label, lineNumber);
  if (value < 1) {
    throw new RangeError(`${label} must be >= 1 at line ${lineNumber}, got ${value}`);
  }
  return value;
}

/** Parses and validates a single AoC 2016 Day 8 LCD instruction line. */
export function parseScreenInstruction(rawLine: string, lineNumber: number): ScreenInstruction {
  const line = rawLine.trim();
  if (line.length === 0) {
    throw new Error(`Empty instruction at line ${lineNumber}`);
  }

  const rectMatch = RECT_PATTERN.exec(line);
  if (rectMatch !== null) {
    const width = parsePositiveInt(rectMatch[1]!, 'rect width', lineNumber);
    const height = parsePositiveInt(rectMatch[2]!, 'rect height', lineNumber);
    return Object.freeze({ kind: 'rect', width, height });
  }

  const rowMatch = ROTATE_ROW_PATTERN.exec(line);
  if (rowMatch !== null) {
    const row = parseNonNegativeInt(rowMatch[1]!, 'row index', lineNumber);
    const amount = parseNonNegativeInt(rowMatch[2]!, 'rotation amount', lineNumber);
    return Object.freeze({ kind: 'rotate-row', row, amount });
  }

  const colMatch = ROTATE_COL_PATTERN.exec(line);
  if (colMatch !== null) {
    const column = parseNonNegativeInt(colMatch[1]!, 'column index', lineNumber);
    const amount = parseNonNegativeInt(colMatch[2]!, 'rotation amount', lineNumber);
    return Object.freeze({ kind: 'rotate-column', column, amount });
  }

  throw new Error(`Invalid instruction at line ${lineNumber}: ${line}`);
}

/** Parses newline-delimited LCD instructions into a frozen instruction array. */
export function parseScreenInstructions(rawInput: string): readonly ScreenInstruction[] {
  if (rawInput.trim().length === 0) {
    throw new Error('Screen instruction input must not be empty');
  }
  const rawLines = rawInput.trim().split(/\r?\n/);
  const instructions: ScreenInstruction[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    instructions.push(parseScreenInstruction(rawLines[i]!, i + 1));
  }
  return Object.freeze(instructions);
}
