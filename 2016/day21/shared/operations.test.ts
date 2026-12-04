import { describe, expect, it } from 'vitest';
import {
  MovePositionOp,
  ReverseSpanOp,
  RotateByLetterOp,
  RotateStepsOp,
  SwapLetterOp,
  SwapPositionOp,
} from './operations';
import type { ScrambleOperation } from './types';

function toChars(value: string): readonly string[] {
  return Object.freeze([...value]);
}

describe('2016 Day 21 ScrambleOperations', () => {
  it('swaps positions and self-inverts while rejecting out-of-bounds indices', () => {
    const op = new SwapPositionOp(4, 0);
    expect(op.description).toBe('swap position 4 with position 0');
    const out = op.apply(toChars('abcde'));
    expect(out.join('')).toBe('ebcda');
    expect(Object.isFrozen(out)).toBe(true);
    expect(op.invert(out).join('')).toBe('abcde');

    expect(() => op.apply(toChars('abcd'))).toThrow(RangeError);
    expect(() => new SwapPositionOp(-1, 0).apply(toChars('abcde'))).toThrow(RangeError);
    expect(() => new SwapPositionOp(1.5, 0).apply(toChars('abcde'))).toThrow(RangeError);
  });

  it('swaps letters and self-inverts while rejecting missing letters', () => {
    const op = new SwapLetterOp('d', 'b');
    expect(op.description).toBe('swap letter d with letter b');
    const out = op.apply(toChars('ebcda'));
    expect(out.join('')).toBe('edcba');
    expect(op.invert(out).join('')).toBe('ebcda');

    expect(() => op.apply(toChars('ebcaa'))).toThrow(RangeError);
    expect(() => new SwapLetterOp('z', 'b').apply(toChars('ebcda'))).toThrow(RangeError);
  });

  it('rotates left/right by steps and inverts via euclideanMod', () => {
    const left1 = new RotateStepsOp('left', 1);
    expect(left1.description).toBe('rotate left 1 step');
    expect(left1.apply(toChars('abcde')).join('')).toBe('bcdea');
    expect(left1.invert(toChars('bcdea')).join('')).toBe('abcde');

    const right10 = new RotateStepsOp('right', 10);
    expect(right10.description).toBe('rotate right 10 steps');
    expect(right10.apply(toChars('abcdefgh')).join('')).toBe('ghabcdef');
    expect(right10.invert(toChars('ghabcdef')).join('')).toBe('abcdefgh');

    expect(() => new RotateStepsOp('left', -1)).toThrow(RangeError);
    expect(() => new RotateStepsOp('right', 1.2)).toThrow(RangeError);
    expect(() => left1.apply(toChars(''))).toThrow(RangeError);
  });

  it('rotates based on position of letter and inverts bijectively for length 8', () => {
    const opB = new RotateByLetterOp('b');
    expect(opB.description).toBe('rotate based on position of letter b');
    expect(opB.apply(toChars('abdec')).join('')).toBe('ecabd');

    const opD = new RotateByLetterOp('d');
    expect(opD.apply(toChars('ecabd')).join('')).toBe('decab');

    for (let pos = 0; pos < 8; pos += 1) {
      const chars = [...'abcdefgh'];
      const target = chars[pos]!;
      const op = new RotateByLetterOp(target);
      const scrambled = op.apply(chars);
      expect(op.invert(scrambled).join('')).toBe('abcdefgh');
    }

    expect(() => opB.apply(toChars('acdef'))).toThrow(RangeError);
    expect(() => opB.invert(toChars('acdef'))).toThrow(RangeError);
    // For length 5, target index 0 has two preimages (i=2 and i=4), so invert rejects ambiguity.
    expect(() => new RotateByLetterOp('a').invert(toChars('abcde'))).toThrow(RangeError);
  });

  it('reverses inclusive spans and rejects invalid ranges', () => {
    const op = new ReverseSpanOp(1, 3);
    expect(op.description).toBe('reverse positions 1 through 3');
    const out = op.apply(toChars('abcde'));
    expect(out.join('')).toBe('adcbe');
    expect(op.invert(out).join('')).toBe('abcde');

    expect(() => new ReverseSpanOp(3, 1).apply(toChars('abcde'))).toThrow(RangeError);
    expect(() => new ReverseSpanOp(0, 5).apply(toChars('abcde'))).toThrow(RangeError);
  });

  it('moves position X to position Y and inverts by moving Y to X', () => {
    const forward = new MovePositionOp(1, 4);
    expect(forward.description).toBe('move position 1 to position 4');
    expect(forward.apply(toChars('bcdea')).join('')).toBe('bdeac');
    expect(forward.invert(toChars('bdeac')).join('')).toBe('bcdea');

    const backward = new MovePositionOp(3, 0);
    expect(backward.apply(toChars('bdeac')).join('')).toBe('abdec');
    expect(backward.invert(toChars('abdec')).join('')).toBe('bdeac');

    expect(() => new MovePositionOp(0, 5).apply(toChars('abcde'))).toThrow(RangeError);
  });

  it('round-trips every operation type on an 8-character password', () => {
    const ops: readonly ScrambleOperation[] = [
      new SwapPositionOp(2, 6),
      new SwapLetterOp('a', 'g'),
      new RotateStepsOp('left', 3),
      new RotateStepsOp('right', 5),
      new RotateByLetterOp('f'),
      new ReverseSpanOp(2, 5),
      new MovePositionOp(5, 1),
    ];
    const seed = 'abcdefgh';
    for (const op of ops) {
      const forward = op.apply(toChars(seed));
      expect(op.invert(forward).join('')).toBe(seed);
    }
  });
});
