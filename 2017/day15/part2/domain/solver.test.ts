import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = 'Generator A starts with 65\nGenerator B starts with 8921';

describe('2017 Day 15 Part 2 solver', () => {
  it('computes 309 matches over 5,000,000 picky pairs for the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('filtered-pairs');
    expect(solver.solve(parsed)).toBe(309);
  });

  it('produces bounded trace frames ending at 309 matches', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.matchesSoFar).toBe(309);
  });
});
