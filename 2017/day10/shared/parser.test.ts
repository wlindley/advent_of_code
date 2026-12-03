import { describe, expect, it } from 'vitest';
import { parseCommaLengths } from './parser';

describe('2017 Day 10 comma-length parser', () => {
  it('parses trimmed comma-separated integers into a frozen array', () => {
    const lengths = parseCommaLengths(' 3, 4, 1, 5 \n');
    expect(lengths).toEqual([3, 4, 1, 5]);
    expect(Object.isFrozen(lengths)).toBe(true);
  });

  it('rejects empty inputs, malformed tokens, and out-of-range lengths', () => {
    expect(() => parseCommaLengths('   \n')).toThrow(/empty/i);
    expect(() => parseCommaLengths('3,abc,5')).toThrow(/invalid/i);
    expect(() => parseCommaLengths('3,-1,5')).toThrow(/invalid/i);
    expect(() => parseCommaLengths('3,257,5')).toThrow(RangeError);
  });
});
