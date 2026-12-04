import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 1 Part 1 solver', () => {
  it.each([
    ['(())', '0'],
    ['()()', '0'],
    ['(((', '3'],
    ['(()(()(', '3'],
    ['))(((((', '3'],
    ['())', '-1'],
    ['))(', '-1'],
    [')))', '-3'],
    [')())())', '-3'],
  ])('solves example %s -> %s', (input, expected) => {
    expect(executeSolver(solver, input).answer).toBe(expected);
  });

  it('produces a bounded trace starting at floor 0 and ending at final floor', () => {
    const frames = solver.trace(solver.parse(')())())'));
    expect(frames[0]!.floor).toBe(0);
    expect(frames[frames.length - 1]!.floor).toBe(-3);
  });
});
