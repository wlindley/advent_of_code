import { describe, expect, it } from 'vitest';
import { solver } from './solver';

const EXAMPLE = ['0: 3', '1: 2', '4: 4', '6: 4'].join('\n');

describe('2017 Day 13 Part 2 solver', () => {
  it('finds the minimum safe delay of 10 on the official example', () => {
    const parsed = solver.parse(EXAMPLE);
    expect(solver.solve(parsed)).toBe(10);
  });

  it('produces a zero-catch trace at the minimum safe delay', () => {
    const parsed = solver.parse(EXAMPLE);
    expect(solver.mode).toBe('safe-delay');
    const frames = solver.trace(parsed, { maxSteps: 16 });
    expect(frames.length).toBeGreaterThan(0);
    expect(frames[frames.length - 1]!.delay).toBe(10);
    expect(frames[frames.length - 1]!.caughtSoFar).toEqual([]);
  });

  it('throws when no finite safe delay exists (range-1 layer blocks all delays)', () => {
    const parsed = solver.parse('0: 1\n');
    expect(() => solver.solve(parsed)).toThrow();
  });
});
