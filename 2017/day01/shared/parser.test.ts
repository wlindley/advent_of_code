import { describe, expect, it } from 'vitest';
import { parseDigitRing } from './parser';

describe('parseDigitRing', () => {
  it('parses trimmed ASCII digits into a frozen number array', () => {
    const digits = parseDigitRing('  91212129\n ');
    expect(digits).toEqual([9, 1, 2, 1, 2, 1, 2, 9]);
    expect(Object.isFrozen(digits)).toBe(true);
  });

  it('parses all digits 0 through 9 accurately', () => {
    expect(parseDigitRing('0123456789')).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseDigitRing('')).toThrow(/empty/i);
    expect(() => parseDigitRing('   \n\t ')).toThrow(/empty/i);
  });

  it('rejects non-ASCII-digit characters including signs, spaces inside, and letters', () => {
    expect(() => parseDigitRing('12a34')).toThrow(/digit/i);
    expect(() => parseDigitRing('12 34')).toThrow(/digit/i);
    expect(() => parseDigitRing('-1234')).toThrow(/digit/i);
    expect(() => parseDigitRing('١٢٣٤')).toThrow(/digit/i);
  });
});
