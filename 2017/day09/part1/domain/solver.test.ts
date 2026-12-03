import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2017 Day 9 Part 1 solver', () => {
  it.each([
    ['{}', 1],
    ['{{{}}}', 6],
    ['{{},{}}', 5],
    ['{{{},{},{{}}}}', 16],
    ['{<a>,<a>,<a>,<a>}', 1],
    ['{{<ab>},{<ab>},{<ab>},{<ab>}}', 9],
    ['{{<!!>},{<!!>},{<!!>},{<!!>}}', 9],
    ['{{<a!>},{<a!>},{<a!>},{<ab>}}', 3],
  ])('computes group score for %s as %i', (input, expected) => {
    expect(executeSolver(solver, input).answer).toBe(expected);
  });

  it('produces bounded trace frames ending at totalScore 16 for the featured example', () => {
    const frames = solver.trace(solver.parse('{{{},{},{{}}}}'), { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[4]!.totalScore).toBe(16);
  });
});
