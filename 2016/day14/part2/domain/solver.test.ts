import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2016 Day 14 Part 2 solver', () => {
  it('configures stretched mode for 64 keys and parses trimmed salt cleanly', () => {
    expect(solver.mode).toBe('stretched');
    expect(solver.targetKeyCount).toBe(64);
    expect(solver.parse('  abc \n')).toBe('abc');
  });
});
