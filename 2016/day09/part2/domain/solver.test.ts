import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 9 Part 2 solver', () => {
  it('uses v2 mode and solves official recursive decompression examples', () => {
    expect(solver.mode).toBe('v2');
    expect(executeSolver(solver, 'X(8x2)(3x3)ABCY').answer).toBe(20n);
    expect(executeSolver(solver, '(27x12)(20x12)(13x14)(7x10)(1x12)A').answer).toBe(241920n);
    expect(
      executeSolver(solver, '(25x3)(3x3)ABC(2x3)XY(5x2)PQRSTX(18x9)(3x2)TWO(5x7)SEVEN').answer,
    ).toBe(445n);

    const parsed = solver.parse('X(8x2)(3x3)ABCY');
    const frames = solver.trace(parsed, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.lengthSoFar).toBe(20n);
  });
});
