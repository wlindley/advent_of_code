import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = '..#\n#..\n...';

describe('2017 Day 22 Part 2 solver', () => {
  it('counts 2,511,944 infections after 10,000,000 bursts on the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('evolved');
    expect(solver.solve(parsed)).toBe(2511944);
  });

  it('produces bounded trace frames ending at 2,511,944 infections', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.infectionsSoFar).toBe(2511944);
  });
});
