import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2017 Day 10 Part 1 solver', () => {
  it('computes the product of the first two marks on the 256-mark ring for 3,4,1,5', () => {
    expect(executeSolver(solver, '3,4,1,5').answer).toBe('2');
  });

  it('produces bounded trace frames ending with answerPreview 2', () => {
    const frames = solver.trace(solver.parse('3,4,1,5'), { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.answerPreview).toBe('2');
  });
});
