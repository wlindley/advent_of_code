import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 9 Part 1 solver', () => {
  it('binds V1_FLAT_POLICY and solves X(8x2)(3x3)ABCY to 18n', () => {
    expect(solver.mode).toBe('v1');
    const result = executeSolver(solver, 'X(8x2)(3x3)ABCY');
    expect(result.answer).toBe(18n);
  });

  it('produces 3 trace frames for X(8x2)(3x3)ABCY', () => {
    const parsed = solver.parse('X(8x2)(3x3)ABCY');
    const frames = solver.trace(parsed);
    expect(frames).toHaveLength(3);
    expect(frames[0]!.token).toBe('X');
    expect(frames[1]!.token).toBe('(8x2)');
    expect(frames[1]!.contribution).toBe(16n);
    expect(frames[2]!.lengthSoFar).toBe(18n);
  });
});
