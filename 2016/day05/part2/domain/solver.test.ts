import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2016 Day 5 Part 2 solver', () => {
  it('uses positional mode and parses trimmed Door IDs cleanly', () => {
    expect(solver.mode).toBe('positional');
    expect(solver.parse('  abc \n')).toBe('abc');
  });
});
