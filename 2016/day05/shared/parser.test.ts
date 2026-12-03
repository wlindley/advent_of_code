import { describe, expect, it } from 'vitest';
import { parseDoorId } from './parser';

describe('parseDoorId', () => {
  it('trims surrounding whitespace and returns valid printable ASCII Door IDs', () => {
    expect(parseDoorId('abc')).toBe('abc');
    expect(parseDoorId('  wtnhxymk\n\t ')).toBe('wtnhxymk');
    expect(parseDoorId('A')).toBe('A');
    expect(parseDoorId('a'.repeat(40))).toBe('a'.repeat(40));
  });

  it('rejects empty or whitespace-only inputs', () => {
    expect(() => parseDoorId('')).toThrow(/empty/i);
    expect(() => parseDoorId('   \n\t  ')).toThrow(/empty/i);
  });

  it('rejects inputs containing internal whitespace', () => {
    expect(() => parseDoorId('abc def')).toThrow(/whitespace/i);
    expect(() => parseDoorId('abc\ndef')).toThrow(/whitespace/i);
  });

  it('rejects inputs longer than 40 characters', () => {
    expect(() => parseDoorId('x'.repeat(41))).toThrow(/40/);
  });

  it('rejects non-ASCII and control characters', () => {
    expect(() => parseDoorId('abcé')).toThrow(/ascii/i);
    expect(() => parseDoorId('abc\x00def')).toThrow(/ascii/i);
    expect(() => parseDoorId('abc\x7fdef')).toThrow(/ascii/i);
  });
});
