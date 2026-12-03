import { describe, expect, it } from 'vitest';
import { MAX_MODEL_POLICY, MIN_MODEL_POLICY } from './policy';

describe('MONAD digit pair policies', () => {
  it('computes largest valid 1..9 pairs for MAX_MODEL_POLICY across [-8, 8]', () => {
    expect(MAX_MODEL_POLICY.id).toBe('max');
    expect(MAX_MODEL_POLICY.label.length).toBeGreaterThan(0);

    expect(MAX_MODEL_POLICY.choosePair(0)).toEqual({ pushDigit: 9, popDigit: 9 });
    expect(MAX_MODEL_POLICY.choosePair(2)).toEqual({ pushDigit: 7, popDigit: 9 });
    expect(MAX_MODEL_POLICY.choosePair(-5)).toEqual({ pushDigit: 9, popDigit: 4 });
    expect(MAX_MODEL_POLICY.choosePair(8)).toEqual({ pushDigit: 1, popDigit: 9 });
    expect(MAX_MODEL_POLICY.choosePair(-8)).toEqual({ pushDigit: 9, popDigit: 1 });
  });

  it('computes smallest valid 1..9 pairs for MIN_MODEL_POLICY across [-8, 8]', () => {
    expect(MIN_MODEL_POLICY.id).toBe('min');
    expect(MIN_MODEL_POLICY.label.length).toBeGreaterThan(0);

    expect(MIN_MODEL_POLICY.choosePair(0)).toEqual({ pushDigit: 1, popDigit: 1 });
    expect(MIN_MODEL_POLICY.choosePair(2)).toEqual({ pushDigit: 1, popDigit: 3 });
    expect(MIN_MODEL_POLICY.choosePair(-5)).toEqual({ pushDigit: 6, popDigit: 1 });
    expect(MIN_MODEL_POLICY.choosePair(8)).toEqual({ pushDigit: 1, popDigit: 9 });
    expect(MIN_MODEL_POLICY.choosePair(-8)).toEqual({ pushDigit: 9, popDigit: 1 });
  });

  it('rejects non-integer or out-of-range deltas', () => {
    expect(() => MAX_MODEL_POLICY.choosePair(9)).toThrow(RangeError);
    expect(() => MAX_MODEL_POLICY.choosePair(-9)).toThrow(RangeError);
    expect(() => MIN_MODEL_POLICY.choosePair(1.5)).toThrow(RangeError);
  });
});
