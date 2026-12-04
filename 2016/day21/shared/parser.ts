import {
  MovePositionOp,
  ReverseSpanOp,
  RotateByLetterOp,
  RotateStepsOp,
  SwapLetterOp,
  SwapPositionOp,
} from './operations';
import type { ScrambleOperation, ScramblerInput } from './types';

type OperationRule = readonly [RegExp, (match: RegExpExecArray) => ScrambleOperation];

const OPERATION_RULES: readonly OperationRule[] = [
  [/^swap position (\d+) with position (\d+)$/, (m) => new SwapPositionOp(Number(m[1]), Number(m[2]))],
  [/^swap letter ([a-zA-Z]) with letter ([a-zA-Z])$/, (m) => new SwapLetterOp(m[1]!, m[2]!)],
  [
    /^rotate (left|right) (\d+) steps?$/,
    (m) => new RotateStepsOp(m[1] as 'left' | 'right', Number(m[2])),
  ],
  [/^rotate based on position of letter ([a-zA-Z])$/, (m) => new RotateByLetterOp(m[1]!)],
  [/^reverse positions (\d+) through (\d+)$/, (m) => new ReverseSpanOp(Number(m[1]), Number(m[2]))],
  [/^move position (\d+) to position (\d+)$/, (m) => new MovePositionOp(Number(m[1]), Number(m[2]))],
];

function parseOperationLine(trimmed: string, lineNumber: number): ScrambleOperation {
  for (const [pattern, factory] of OPERATION_RULES) {
    const match = pattern.exec(trimmed);
    if (match !== null) return factory(match);
  }
  throw new Error(`Invalid scramble instruction at line ${lineNumber}: "${trimmed}"`);
}

/** Parses non-empty password scrambling instructions into a frozen `ScramblerInput`. */
export function parseScrambleProgram(raw: string): ScramblerInput {
  const operations: ScrambleOperation[] = [];
  const lines = raw.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    operations.push(parseOperationLine(trimmed, i + 1));
  }

  if (operations.length === 0) {
    throw new Error('Scramble program must contain at least one instruction');
  }
  return Object.freeze({ operations: Object.freeze(operations) });
}
