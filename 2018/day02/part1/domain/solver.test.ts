import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_PART1_INPUT } from '../../shared';
import { solver } from './index';

describe('2018 Day 2 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_PART1_INPUT).answer)).toBe(EXAMPLE_PART1_ANSWER);
    expect(solver.solve(solver.parse('abcdef\nbababc\nabbcde'))).toBe(2);
    expect(solver.solve(solver.parse('abcdef\nabbcde'))).toBe(0);
  });

  it('produces bounded checksum trace frames ending at final counts', () => {
    const inventory = solver.parse(EXAMPLE_PART1_INPUT);
    const frames = solver.trace(inventory, { maxSteps: 3 });
    expect(frames.map((frame) => frame.stepIndex)).toEqual([0, 3, 6]);
    expect(frames[2]?.twoCount).toBe(4);
    expect(frames[2]?.threeCount).toBe(3);
  });

  it('rejects invalid input via parse', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('abcdef\nBAD_ID')).toThrow(SyntaxError);
  });
});
