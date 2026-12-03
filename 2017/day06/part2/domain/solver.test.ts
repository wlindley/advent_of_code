import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2017 Day 6 Part 2 solver', () => {
  it('solves the official Part 2 example via executeSolver', () => {
    expect(solver.mode).toBe('loop-length');
    expect(executeSolver(solver, '0 2 7 0').answer).toBe(4);
  });

  it('produces bounded reallocation cycle trace frames', () => {
    const parsed = solver.parse('0 2 7 0');
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    const last = frames[frames.length - 1]!;
    expect(last.isRepeat).toBe(true);
    expect(last.loopLength).toBe(4);
  });
});
