import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2017 Day 14 Part 2 solver', () => {
  it('computes 1242 contiguous regions for the flqrgnkx example', () => {
    const parsed = solver.parse('flqrgnkx');
    expect(solver.mode).toBe('region-count');
    expect(solver.solve(parsed)).toBe(1242);
  });

  it('produces bounded trace frames ending at 1242 regions', () => {
    const parsed = solver.parse('flqrgnkx');
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.regionsRevealed).toBe(1242);
  });
});
