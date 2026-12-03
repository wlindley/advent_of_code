import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2018 Day 11 Part 2 solver', () => {
  it('solves official variable-size 300x300 examples and produces bounded trace frames', () => {
    expect(solver.mode).toBe('any-size');
    expect(executeSolver(solver, '18').answer).toBe('90,269,16');
    expect(executeSolver(solver, '42').answer).toBe('232,251,12');

    const grid = solver.parse('18');
    const frames = solver.trace(grid, { maxSteps: 12 });
    expect(frames).toHaveLength(12);
    expect(frames[frames.length - 1]!.bestSoFar).toMatchObject({
      x: 90,
      y: 269,
      size: 16,
      totalPower: 113,
    });
  });

  it('rejects invalid serial number inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
    expect(() => solver.parse('-18')).toThrow(RangeError);
  });
});
