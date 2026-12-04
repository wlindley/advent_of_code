import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 2 Part 2 solver', () => {
  it.each([
    ['2x3x4', '34'],
    ['1x1x10', '14'],
    ['2x3x4\n1x1x10', '48'],
  ])('solves example %s -> %s', (input, expected) => {
    expect(executeSolver(solver, input).answer).toBe(expected);
  });

  it('produces a bounded trace with cumulative ribbon totals', () => {
    const frames = solver.trace(solver.parse('2x3x4\n1x1x10'));
    expect(frames).toHaveLength(2);
    expect(frames[0]!.boxTotal).toBe(34);
    expect(frames[1]!.cumulativeTotal).toBe(48);
  });
});
