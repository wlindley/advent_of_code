import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2017 Day 5 Part 1 solver', () => {
  it('solves the official trampoline example in 5 jumps', () => {
    expect(executeSolver(solver, '0\n3\n0\n1\n-3').answer).toBe(5);
  });

  it('produces bounded trace frames ending at exit step 5', () => {
    const frames = solver.trace(solver.parse('0\n3\n0\n1\n-3'), { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.executedSteps).toBe(5);
    expect(frames[3]!.exited).toBe(true);
  });
});
