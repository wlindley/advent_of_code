import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2018 Day 11 Part 1 solver', () => {
  it('solves official 300x300 examples and produces bounded trace frames', () => {
    expect(solver.mode).toBe('fixed-3x3');
    expect(executeSolver(solver, '18').answer).toBe('33,45');
    expect(executeSolver(solver, '42').answer).toBe('21,61');

    const grid = solver.parse('18');
    const frames = solver.trace(grid, { maxSteps: 12 });
    expect(frames).toHaveLength(12);
    expect(frames[frames.length - 1]!.bestSoFar).toMatchObject({
      x: 33,
      y: 45,
      size: 3,
      totalPower: 29,
    });
  });

  it('rejects invalid serial number inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
    expect(() => solver.parse('-18')).toThrow(RangeError);
  });
});
