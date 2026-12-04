import { describe, expect, it } from 'vitest';
import { parseGridCoordinate } from './parser';

describe('parseGridCoordinate', () => {
  it('parses valid prose containing row and column coordinates into a frozen object', () => {
    const coord = parseGridCoordinate(
      'To continue, please consult the code grid in the manual. Enter the code at row 6, column 6.',
    );
    expect(coord).toEqual({ row: 6, col: 6 });
    expect(Object.isFrozen(coord)).toBe(true);
  });

  it('handles case-insensitive keywords and flexible whitespace', () => {
    expect(parseGridCoordinate('  ROW   12 ,  CoLuMn   34 \n')).toEqual({ row: 12, col: 34 });
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseGridCoordinate('   \n\t ')).toThrow(/empty/i);
  });

  it('rejects input missing row/column coordinates', () => {
    expect(() => parseGridCoordinate('Enter the code at line 4, pos 2.')).toThrow(/row.*column/i);
  });

  it('rejects zero row or zero column', () => {
    expect(() => parseGridCoordinate('row 0, column 5')).toThrow(RangeError);
    expect(() => parseGridCoordinate('row 5, column 0')).toThrow(RangeError);
  });

  it('rejects non-safe integers for row or column', () => {
    expect(() => parseGridCoordinate('row 9007199254740992, column 1')).toThrow(RangeError);
    expect(() => parseGridCoordinate('row 1, column 9007199254740992')).toThrow(RangeError);
  });
});
