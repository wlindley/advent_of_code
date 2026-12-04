import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 3 Part 1 solver', () => {
  it.each([
    ['>', '2'],
    ['^>v<', '4'],
    ['^v^v^v^v^v', '2'],
  ])('solves example %s -> %s', (input, expected) => {
    expect(executeSolver(solver, input).answer).toBe(expected);
  });

  it('produces a bounded trace starting at origin with 1 courier', () => {
    const frames = solver.trace(solver.parse('^>v<'));
    expect(frames).toHaveLength(5);
    expect(frames[0]!.uniqueHouseCount).toBe(1);
    expect(frames[4]!.uniqueHouseCount).toBe(4);
    expect(frames[4]!.totalPresents).toBe(5);
  });
});
