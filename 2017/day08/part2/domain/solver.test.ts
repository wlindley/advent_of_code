import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
  'b inc 5 if a > 1',
  'a inc 1 if b < 5',
  'c dec -10 if a >= 1',
  'c inc -20 if c == 10',
].join('\n');

describe('2017 Day 8 Part 2 solver', () => {
  it('solves the official Part 2 example via executeSolver', () => {
    expect(solver.mode).toBe('all-time-max');
    expect(executeSolver(solver, EXAMPLE).answer).toBe(10);
  });

  it('produces bounded register peak trace frames', () => {
    const parsed = solver.parse(EXAMPLE);
    const frames = solver.trace(parsed, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    const last = frames[frames.length - 1]!;
    expect(last.currentMax).toBe(1);
    expect(last.allTimeMax).toBe(10);
  });
});
