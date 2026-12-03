import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = ['0/2', '2/2', '2/3', '3/4', '3/5', '0/1', '10/1', '9/10'].join('\n');

describe('2017 Day 24 Part 2 solver', () => {
  it('finds strength 19 (length 4) on the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('longest');
    expect(solver.solve(parsed)).toBe(19);
  });

  it('produces bounded trace frames ending at length 4 and strength 19', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames.length).toBeGreaterThan(0);
    const last = frames[frames.length - 1]!;
    expect(last.length).toBe(4);
    expect(last.strength).toBe(19);
  });
});
