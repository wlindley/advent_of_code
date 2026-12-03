import { describe, expect, it } from 'vitest';
import { parseDiskKey } from './parser';

describe('parseDiskKey', () => {
  it('trims outer whitespace and returns a frozen DiskKey', () => {
    const parsed = parseDiskKey('  flqrgnkx\n');
    expect(parsed).toEqual({ key: 'flqrgnkx' });
    expect(Object.isFrozen(parsed)).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseDiskKey('')).toThrow(/empty/i);
    expect(() => parseDiskKey('   \n\t  ')).toThrow(/empty/i);
  });

  it('rejects keys containing internal whitespace', () => {
    expect(() => parseDiskKey('flqr gnkx')).toThrow(/whitespace/i);
    expect(() => parseDiskKey('flqr\ngnkx')).toThrow(/whitespace/i);
  });
});
