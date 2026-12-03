import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  'b inc 5 if a > 1',
  'a inc 1 if b < 5',
  'c dec -10 if a >= 1',
  'c inc -20 if c == 10',
].join('\n');

describe('2017 Day 8 Part 1 solver', () => {
  it('returns 1 as the largest final register value for the official example', () => {
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(1);
  });

  it('produces bounded trace frames ending at final max 1', () => {
    const frames = solver.trace(solver.parse(EXAMPLE_INPUT), { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.currentMax).toBe(1);
    expect(frames[2]!.allTimeMax).toBe(10);
  });
});
