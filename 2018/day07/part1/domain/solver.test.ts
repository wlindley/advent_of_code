import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_SLEIGH_STEPS } from '../../shared';
import { solver } from './index';

describe('2018 Day 7 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_SLEIGH_STEPS).answer)).toBe(EXAMPLE_PART1_ANSWER);
    const graph = solver.parse(EXAMPLE_SLEIGH_STEPS);
    expect(solver.solve(graph)).toBe(EXAMPLE_PART1_ANSWER);
  });

  it('produces bounded lexicographical trace frames ending at CABDFE', () => {
    const graph = solver.parse(EXAMPLE_SLEIGH_STEPS);
    const frames = solver.trace(graph, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[0]?.completedOrder).toBe('');
    expect(frames[3]?.completedOrder).toBe(EXAMPLE_PART1_ANSWER);
  });

  it('rejects invalid input and cyclic graphs', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('not a step')).toThrow(SyntaxError);
    const cycle = solver.parse([
      'Step A must be finished before step B can begin.',
      'Step B must be finished before step A can begin.',
    ].join('\n'));
    expect(() => solver.solve(cycle)).toThrow(RangeError);
  });
});
