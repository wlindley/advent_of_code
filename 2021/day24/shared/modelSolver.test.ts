import { describe, expect, it } from 'vitest';
import {
  EXAMPLE_MONAD_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
} from './example';
import { solveMonadModel } from './modelSolver';
import { parseAluProgram } from './parser';
import { MAX_MODEL_POLICY, MIN_MODEL_POLICY, type ModelNumberPolicy } from './policy';

describe('MONAD constraint solver with ALU verification', () => {
  it('solves synthetic MONAD program for both MAX and MIN policies and verifies z === 0', () => {
    const program = parseAluProgram(EXAMPLE_MONAD_INPUT);

    const maxSol = solveMonadModel(program, MAX_MODEL_POLICY);
    expect(Object.isFrozen(maxSol)).toBe(true);
    expect(maxSol.modelNumber).toBe(EXAMPLE_PART1_ANSWER);
    expect(maxSol.isValid).toBe(true);
    expect(maxSol.finalState.z).toBe(0);

    const minSol = solveMonadModel(program, MIN_MODEL_POLICY);
    expect(minSol.modelNumber).toBe(EXAMPLE_PART2_ANSWER);
    expect(minSol.isValid).toBe(true);
    expect(minSol.finalState.z).toBe(0);
  });

  it('rejects out-of-range digits or unsatisfying digit pairs returned by a policy', () => {
    const program = parseAluProgram(EXAMPLE_MONAD_INPUT);

    const outOfRangePolicy: ModelNumberPolicy = {
      id: 'max',
      label: 'Invalid digit',
      choosePair: () => ({ pushDigit: 0, popDigit: 5 }),
    };
    expect(() => solveMonadModel(program, outOfRangePolicy)).toThrow(RangeError);

    const wrongRelationPolicy: ModelNumberPolicy = {
      id: 'max',
      label: 'Unsatisfying digit pair',
      choosePair: () => ({ pushDigit: 5, popDigit: 5 }),
    };
    expect(() => solveMonadModel(program, wrongRelationPolicy)).toThrow();
  });
});
