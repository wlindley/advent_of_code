import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 3 Part 2 solver', () => {
  it.each([
    ['^v', '3'],
    ['^>v<', '3'],
    ['^v^v^v^v^v', '11'],
  ])('solves example %s -> %s', (input, expected) => {
    expect(executeSolver(solver, input).answer).toBe(expected);
  });

  it('produces a bounded trace with 2 alternating couriers starting at origin', () => {
    const frames = solver.trace(solver.parse('^v^v^v^v^v'));
    expect(frames).toHaveLength(11);
    expect(frames[0]!.uniqueHouseCount).toBe(1);
    expect(frames[0]!.totalPresents).toBe(2);
    expect(frames[10]!.uniqueHouseCount).toBe(11);
    expect(frames[10]!.totalPresents).toBe(12);
  });
});
