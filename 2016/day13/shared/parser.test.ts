import { describe, expect, it } from 'vitest';
import { parseFavoriteNumber } from './parser';

describe('parseFavoriteNumber', () => {
  it('parses trimmed non-negative integers including zero', () => {
    expect(parseFavoriteNumber('0')).toBe(0);
    expect(parseFavoriteNumber('10')).toBe(10);
    expect(parseFavoriteNumber('  1350\r\n')).toBe(1350);
  });

  it('rejects empty or whitespace-only inputs', () => {
    expect(() => parseFavoriteNumber('')).toThrow(/empty/i);
    expect(() => parseFavoriteNumber('   \n\t ')).toThrow(/empty/i);
  });

  it('rejects negative, fractional, signed, or non-numeric strings', () => {
    expect(() => parseFavoriteNumber('-1')).toThrow(/non-negative integer/i);
    expect(() => parseFavoriteNumber('+10')).toThrow(/non-negative integer/i);
    expect(() => parseFavoriteNumber('3.14')).toThrow(/non-negative integer/i);
    expect(() => parseFavoriteNumber('1e3')).toThrow(/non-negative integer/i);
    expect(() => parseFavoriteNumber('10 abc')).toThrow(/non-negative integer/i);
    expect(() => parseFavoriteNumber('abc')).toThrow(/non-negative integer/i);
  });

  it('rejects integers exceeding Number.MAX_SAFE_INTEGER', () => {
    expect(() => parseFavoriteNumber('9007199254740992')).toThrow(/safe integer/i);
  });
});
