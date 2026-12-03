import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = ['0: 3', '1: 2', '4: 4', '6: 4'].join('\n');

describe('2017 Day 13 Part 1 solver', () => {
  it('computes trip severity (24) for the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(parsed)).toBe(24);
    expect(solver.mode).toBe('immediate-severity');
  });

  it('produces bounded trace frames ending at severity 24', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.severitySoFar).toBe(24);
  });
});
