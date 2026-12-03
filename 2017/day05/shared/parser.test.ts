import { describe, expect, it } from 'vitest';
import { parseJumpOffsets } from './parser';

describe('parseJumpOffsets', () => {
  it('parses signed offsets, handles CRLF/blank lines, normalizes -0, and freezes result', () => {
    const parsed = parseJumpOffsets('  0 \r\n\r\n 3\n-0\n1\n -3 \r\n');
    expect(parsed).toEqual([0, 3, 0, 1, -3]);
    expect(Object.is(parsed[2], 0)).toBe(true);
    expect(Object.isFrozen(parsed)).toBe(true);
  });

  it('accepts 32-bit signed integer boundary values', () => {
    const parsed = parseJumpOffsets('-2147483648\n2147483647');
    expect(parsed).toEqual([-2147483648, 2147483647]);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseJumpOffsets('')).toThrow();
    expect(() => parseJumpOffsets('  \r\n\t  ')).toThrow();
  });

  it('rejects non-integer tokens', () => {
    expect(() => parseJumpOffsets('0\nabc\n1')).toThrow();
    expect(() => parseJumpOffsets('1.5')).toThrow();
    expect(() => parseJumpOffsets('+2')).toThrow();
  });

  it('rejects integers outside 32-bit signed range or unsafe integers', () => {
    expect(() => parseJumpOffsets('2147483648')).toThrow(RangeError);
    expect(() => parseJumpOffsets('-2147483649')).toThrow(RangeError);
    expect(() => parseJumpOffsets('99999999999999999999')).toThrow(RangeError);
  });
});
