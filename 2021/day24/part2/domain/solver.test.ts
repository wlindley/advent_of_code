import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import {
  analyzeMonad,
  buildMonadProgramSource,
  EXAMPLE_MONAD_INPUT,
  EXAMPLE_PART2_ANSWER,
  type MonadBlockSpec,
  runAluProgram,
} from '../../shared';
import { solver } from './index';

const BOUNDARY_DELTA_SPECS: readonly MonadBlockSpec[] = [
  [1, 10, 8],
  [1, 11, 0],
  [1, 12, 5],
  [26, -5, 1],
  [1, 13, 9],
  [26, -1, 1],
  [1, 10, 1],
  [26, -9, 1],
  [1, 11, 3],
  [26, -3, 1],
  [1, 12, 4],
  [26, -4, 1],
  [26, -8, 1],
  [26, 0, 1],
];

describe('2021 Day 24 Part 2 solver', () => {
  it('solves the synthetic 14-digit MONAD example to the minimum valid model number', () => {
    expect(solver.policy.id).toBe('min');
    const result = executeSolver(solver, EXAMPLE_MONAD_INPUT);
    expect(result.answer).toBe(EXAMPLE_PART2_ANSWER);
    expect(result.answer).toBe('16131119161415');
    expect(result.answer).toMatch(/^[1-9]{14}$/);
  });

  it('proves ALU validity and minimality across every constraint pair', () => {
    const program = solver.parse(EXAMPLE_MONAD_INPUT);
    const structure = analyzeMonad(program);
    const answer = solver.solve(program);
    const digits = [...answer].map(Number);

    expect(runAluProgram(program.instructions, digits).z).toBe(0);
    for (const c of structure.constraints) {
      expect(Math.min(digits[c.pushIndex]!, digits[c.popIndex]!)).toBe(1);
    }
    for (let i = 0; i < digits.length; i++) {
      if (digits[i]! <= 1) continue;
      const lowered = [...digits];
      lowered[i] = digits[i]! - 1;
      expect(runAluProgram(program.instructions, lowered).z).not.toBe(0);
    }
  });

  it('handles boundary deltas (+8, -8, 0) cleanly', () => {
    const source = buildMonadProgramSource(BOUNDARY_DELTA_SPECS);
    expect(executeSolver(solver, source).answer).toBe('19111991111119');
  });

  it('traces full 15-frame execution and bounded maxSteps slice', () => {
    const program = solver.parse(EXAMPLE_MONAD_INPUT);
    const full = solver.trace(program);
    expect(full).toHaveLength(15);
    expect(full[14]!.isValidFinal).toBe(true);
    expect(full[14]!.state.z).toBe(0);
    expect(full[14]!.solution.modelNumber).toBe(EXAMPLE_PART2_ANSWER);

    const bounded = solver.trace(program, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded[0]!.stepIndex).toBe(0);
    expect(bounded[5]!.stepIndex).toBe(14);
    expect(bounded[5]!.isValidFinal).toBe(true);
  });

  it('rejects empty source at parse boundary', () => {
    expect(() => solver.parse('')).toThrow();
  });

  it('rejects incomplete program at solve boundary', () => {
    const incomplete = solver.parse('inp w');
    expect(() => solver.solve(incomplete)).toThrow();
  });

  it('rejects non-positive maxSteps at trace boundary', () => {
    const program = solver.parse(EXAMPLE_MONAD_INPUT);
    expect(() => solver.trace(program, { maxSteps: 0 })).toThrow(RangeError);
  });
});
