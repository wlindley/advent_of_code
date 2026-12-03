import { describe, expect, it } from 'vitest';
import { parseSpreadsheet } from './parser';

describe('parseSpreadsheet', () => {
  it('parses tab- and space-separated integers with CRLF and blank lines into frozen rows', () => {
    const raw = '\r\n 5\t1  9\t5 \r\n\r\n  7   5\t3\r\n2 4 6 8\n\n';
    const grid = parseSpreadsheet(raw);

    expect(grid).toEqual([
      [5, 1, 9, 5],
      [7, 5, 3],
      [2, 4, 6, 8],
    ]);
    expect(Object.isFrozen(grid)).toBe(true);
    expect(Object.isFrozen(grid[0])).toBe(true);
  });

  it('parses negative integers and normalizes -0 to 0', () => {
    const grid = parseSpreadsheet('-4 -0 12');
    expect(grid).toEqual([[-4, 0, 12]]);
    expect(Object.is(grid[0]![1], 0)).toBe(true);
  });

  it('rejects empty or whitespace-only spreadsheet input', () => {
    expect(() => parseSpreadsheet('')).toThrow(/empty|row/i);
    expect(() => parseSpreadsheet('  \r\n\t \n ')).toThrow(/empty|row/i);
  });

  it('rejects malformed non-integer tokens', () => {
    expect(() => parseSpreadsheet('1 2 abc')).toThrow(/invalid/i);
    expect(() => parseSpreadsheet('1 2.5 3')).toThrow(/invalid/i);
    expect(() => parseSpreadsheet('1 +2 3')).toThrow(/invalid/i);
  });

  it('rejects integers outside the safe integer range', () => {
    expect(() => parseSpreadsheet('9007199254740992 1')).toThrow(RangeError);
    expect(() => parseSpreadsheet('-9007199254740992 1')).toThrow(RangeError);
  });
});
