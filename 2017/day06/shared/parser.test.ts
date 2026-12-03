import { describe, expect, it } from 'vitest';
import { parseMemoryBanks } from './parser';

describe('parseMemoryBanks', () => {
  it('parses tab- and space-separated non-negative integers into a frozen array', () => {
    const banks = parseMemoryBanks('  0\t2   7\n0  ');
    expect(banks).toEqual([0, 2, 7, 0]);
    expect(Object.isFrozen(banks)).toBe(true);
  });

  it('parses a single bank input', () => {
    expect(parseMemoryBanks('42')).toEqual([42]);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseMemoryBanks('')).toThrow();
    expect(() => parseMemoryBanks('  \t\n  ')).toThrow();
  });

  it('rejects negative numbers, decimals, and non-numeric tokens', () => {
    expect(() => parseMemoryBanks('0 -2 7 0')).toThrow();
    expect(() => parseMemoryBanks('0 2.5 7 0')).toThrow();
    expect(() => parseMemoryBanks('0 two 7 0')).toThrow();
  });

  it('rejects integers outside the safe integer range', () => {
    expect(() => parseMemoryBanks('99999999999999999 0')).toThrow(RangeError);
  });
});
