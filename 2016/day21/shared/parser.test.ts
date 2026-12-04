import { describe, expect, it } from 'vitest';
import {
  MovePositionOp,
  ReverseSpanOp,
  RotateByLetterOp,
  RotateStepsOp,
  SwapLetterOp,
  SwapPositionOp,
} from './operations';
import { parseScrambleProgram } from './parser';

describe('2016 Day 21 parser', () => {
  it('parses all six instruction forms and ignores blank lines', () => {
    const raw = `
      swap position 4 with position 0
      swap letter d with letter b
      reverse positions 0 through 4
      rotate left 1 step
      rotate right 2 steps
      move position 1 to position 4

      rotate based on position of letter b
    `;
    const parsed = parseScrambleProgram(raw);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed.operations)).toBe(true);
    expect(parsed.operations).toHaveLength(7);
    expect(parsed.operations[0]).toBeInstanceOf(SwapPositionOp);
    expect(parsed.operations[1]).toBeInstanceOf(SwapLetterOp);
    expect(parsed.operations[2]).toBeInstanceOf(ReverseSpanOp);
    expect(parsed.operations[3]).toBeInstanceOf(RotateStepsOp);
    expect(parsed.operations[4]).toBeInstanceOf(RotateStepsOp);
    expect(parsed.operations[5]).toBeInstanceOf(MovePositionOp);
    expect(parsed.operations[6]).toBeInstanceOf(RotateByLetterOp);
  });

  it('rejects empty input and unrecognized instructions', () => {
    expect(() => parseScrambleProgram('')).toThrow(/at least one instruction/);
    expect(() => parseScrambleProgram('   \n\t\n  ')).toThrow(/at least one instruction/);
    expect(() => parseScrambleProgram('swap position 1 with position 2\nbogus line')).toThrow(
      /line 2/,
    );
    expect(() => parseScrambleProgram('rotate left -1 steps')).toThrow(/line 1/);
  });
});
