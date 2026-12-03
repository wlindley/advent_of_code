import { describe, expect, it } from 'vitest';
import { parseSideRows } from './parser';

describe('parseSideRows', () => {
  it('parses whitespace-separated integer triples into frozen rows', () => {
    const parsed = parseSideRows('  5   10   25\n3 4 5\n  101\t301\t501  ');
    expect(parsed).toEqual([
      [5, 10, 25],
      [3, 4, 5],
      [101, 301, 501],
    ]);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed[0])).toBe(true);
  });

  it('trims outer blank lines and handles CRLF line endings', () => {
    const parsed = parseSideRows('\n  \r\n  10 20 30 \r\n 40 50 60 \r\n\n');
    expect(parsed).toEqual([
      [10, 20, 30],
      [40, 50, 60],
    ]);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseSideRows('')).toThrow(/empty/i);
    expect(() => parseSideRows('   \n\t\r\n  ')).toThrow(/empty/i);
  });

  it('rejects empty inner lines', () => {
    expect(() => parseSideRows('1 2 3\n\n4 5 6')).toThrow(/empty line/i);
    expect(() => parseSideRows('1 2 3\n   \n4 5 6')).toThrow(/empty line/i);
  });

  it.each(['1 2', '1 2 3 4', '42'])('rejects row without 3 values: %j', (raw) => {
    expect(() => parseSideRows(raw)).toThrow(/expected 3/i);
  });

  it.each([
    '-5 10 25',
    '5 10.5 25',
    '5 abc 25',
    '5 +10 25',
  ])('rejects non-integer token in %j', (raw) => {
    expect(() => parseSideRows(raw)).toThrow(/invalid side length/i);
  });

  it('rejects zero and unsafe integers', () => {
    expect(() => parseSideRows('0 4 5')).toThrow(/positive safe integer/i);
    expect(() => parseSideRows('99999999999999999999 4 5')).toThrow(/positive safe integer/i);
  });
});
