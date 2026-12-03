import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_MONAD_INPUT, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2021 Day 24 Part 1 solver', () => {
  it('solves the synthetic 14-digit MONAD example to the maximum valid model number', () => {
    expect(solver.policy.id).toBe('max');
    const result = executeSolver(solver, EXAMPLE_MONAD_INPUT);
    expect(result.answer).toBe(EXAMPLE_PART1_ANSWER);
  });

  it('traces block-by-block ALU states with optional maxSteps cap', () => {
    const program = solver.parse(EXAMPLE_MONAD_INPUT);
    const full = solver.trace(program);
    expect(full).toHaveLength(15);
    expect(full[0]!.stepIndex).toBe(0);
    expect(full[14]!.isValidFinal).toBe(true);
    expect(full[14]!.solution.modelNumber).toBe(EXAMPLE_PART1_ANSWER);

    const bounded = solver.trace(program, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded[5]!.isValidFinal).toBe(true);
  });

  it('rejects invalid programs at parse and solve boundaries', () => {
    expect(() => solver.parse('')).toThrow();
    expect(() => solver.solve(solver.parse('inp w'))).toThrow();
  });
});
