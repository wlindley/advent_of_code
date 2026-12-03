import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_LICENSE_INPUT, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 8 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_LICENSE_INPUT).answer)).toBe(EXAMPLE_PART1_ANSWER);
    const tree = solver.parse(EXAMPLE_LICENSE_INPUT);
    expect(solver.solve(tree)).toBe(Number(EXAMPLE_PART1_ANSWER));
  });

  it('produces bounded post-order metadata trace frames ending at 138', () => {
    const tree = solver.parse(EXAMPLE_LICENSE_INPUT);
    const frames = solver.trace(tree, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]?.mode).toBe('metadata-sum');
    expect(frames[0]?.visitedNodes).toBe(1);
    expect(frames[2]?.visitedNodes).toBe(4);
    expect(frames[2]?.runningTotal).toBe(138);
  });

  it('rejects malformed or truncated license inputs', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('1 0 0')).toThrow(RangeError);
    expect(() => solver.parse('0 1 x')).toThrow(SyntaxError);
  });
});
