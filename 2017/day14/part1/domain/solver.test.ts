import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2017 Day 14 Part 1 solver', () => {
  it('computes 8108 used squares for the flqrgnkx example', () => {
    const parsed = solver.parse('flqrgnkx');
    expect(solver.mode).toBe('used-squares');
    expect(solver.solve(parsed)).toBe(8108);
  });

  it('produces bounded trace frames ending at 8108 used squares', () => {
    const parsed = solver.parse('flqrgnkx');
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.usedSoFar).toBe(8108);
  });
});
