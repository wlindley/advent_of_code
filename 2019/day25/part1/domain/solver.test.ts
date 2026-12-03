import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_CRYOSTASIS_PROGRAM, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2019 Day 25 Part 1 domain solver', () => {
  it('solves the example Cryostasis starship ROM to the airlock password', () => {
    const result = executeSolver(solver, EXAMPLE_CRYOSTASIS_PROGRAM);
    expect(result.answer).toBe(EXAMPLE_PART1_ANSWER);

    const program = solver.parse(EXAMPLE_CRYOSTASIS_PROGRAM);
    const trace = solver.trace(program, { maxSteps: 10 });
    expect(trace.length).toBe(10);
    expect(trace[trace.length - 1]!.password).toBe(EXAMPLE_PART1_ANSWER);
  });
});
