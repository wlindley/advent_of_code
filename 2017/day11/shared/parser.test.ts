import { describe, expect, it } from 'vitest';
import { parseHexPath } from './parser';

describe('parseHexPath', () => {
  it('parses all six valid hex directions and trims whitespace/newlines', () => {
    const parsed = parseHexPath('  n, ne , se,\n s , sw, nw \n');
    expect(parsed).toEqual(['n', 'ne', 'se', 's', 'sw', 'nw']);
    expect(Object.isFrozen(parsed)).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseHexPath('')).toThrow(/empty/i);
    expect(() => parseHexPath('   \n\t ')).toThrow(/empty/i);
  });

  it('rejects unknown or empty direction tokens', () => {
    expect(() => parseHexPath('n,e,s')).toThrow(/Invalid hex direction/);
    expect(() => parseHexPath('n,,s')).toThrow(/Invalid hex direction/);
  });
});
