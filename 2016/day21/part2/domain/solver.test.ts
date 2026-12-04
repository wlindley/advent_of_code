import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { ScramblerSolver } from '../../shared';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'swap position 4 with position 0',
  'swap letter d with letter b',
  'reverse positions 0 through 4',
  'rotate left 1 step',
  'move position 1 to position 4',
  'move position 3 to position 0',
  'rotate based on position of letter b',
  'rotate based on position of letter d',
].join('\n');

describe('2016 Day 21 Part 2 solver', () => {
  it('unscrambles fbgdceah in reverse and round-trips forward', () => {
    expect(solver).toBeInstanceOf(ScramblerSolver);
    expect(solver.seed).toBe('fbgdceah');
    expect(solver.direction).toBe('reverse');

    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('efghdabc');

    const forwardSolver = new ScramblerSolver(result.answer, 'forward');
    expect(executeSolver(forwardSolver, EXAMPLE_INPUT).answer).toBe('fbgdceah');
  });
});
