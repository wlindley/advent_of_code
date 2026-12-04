import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 1 Part 2 solver', () => {
  it.each([
    [')', '1'],
    ['()())', '5'],
  ])('finds first basement entry for %s -> %s', (input, expected) => {
    expect(executeSolver(solver, input).answer).toBe(expected);
  });

  it('produces a trace ending at the first basement crossing', () => {
    const frames = solver.trace(solver.parse('()())'));
    expect(frames[0]!.floor).toBe(0);
    expect(frames[frames.length - 1]!.position).toBe(5);
    expect(frames[frames.length - 1]!.floor).toBe(-1);
  });
});
