import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2017 Day 1 Part 1 solver', () => {
  it.each([
    ['1122', 3],
    ['1111', 4],
    ['1234', 0],
    ['91212129', 9],
  ])('solves official example %s -> %i', (input, expected) => {
    const execution = executeSolver(solver, input);
    expect(execution.answer).toBe(expected);
  });

  it('uses next-digit mode and emits bounded trace frames', () => {
    expect(solver.mode).toBe('next-digit');
    const digits = solver.parse('91212129');
    const frames = solver.trace(digits, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.runningSum).toBe(9);
  });
});
