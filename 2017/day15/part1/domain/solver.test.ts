import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = 'Generator A starts with 65\nGenerator B starts with 8921';

describe('2017 Day 15 Part 1 solver', () => {
  it('counts 588 low-16-bit matches over 40,000,000 unfiltered pairs', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('all-pairs');
    expect(solver.solve(parsed)).toBe(588);
  });

  it('produces bounded trace frames ending at 588 matches', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[0]!.pairIndex).toBe(1);
    expect(frames[frames.length - 1]!.pairIndex).toBe(40_000_000);
    expect(frames[frames.length - 1]!.matchesSoFar).toBe(588);
  });
});
