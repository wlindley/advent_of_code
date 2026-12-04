import { describe, expect, it } from 'vitest';
import { parseTrapFloor } from './parser';

describe('parseTrapFloor', () => {
  it('trims outer whitespace and returns a frozen TrapFloorInput', () => {
    const parsed = parseTrapFloor('  ..^^. \n');
    expect(parsed).toEqual({ initialRow: '..^^.', width: 5 });
    expect(Object.isFrozen(parsed)).toBe(true);
  });

  it('accepts all-safe or all-trap single-row inputs', () => {
    expect(parseTrapFloor('.')).toEqual({ initialRow: '.', width: 1 });
    expect(parseTrapFloor('^^^^')).toEqual({ initialRow: '^^^^', width: 4 });
  });

  it('rejects empty or whitespace-only inputs', () => {
    expect(() => parseTrapFloor('')).toThrow('non-empty');
    expect(() => parseTrapFloor('   \t\n  ')).toThrow('non-empty');
  });

  it('rejects multi-line inputs', () => {
    expect(() => parseTrapFloor('..^^.\n.^^^^')).toThrow('single line');
    expect(() => parseTrapFloor('..^^.\r\n.^^^^')).toThrow('single line');
  });

  it('rejects characters other than "." and "^"', () => {
    expect(() => parseTrapFloor('..x^.')).toThrow("only '.' and '^'");
    expect(() => parseTrapFloor('.. ^.')).toThrow("only '.' and '^'");
  });
});
