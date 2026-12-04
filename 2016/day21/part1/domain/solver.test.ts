import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { ScramblerSolver } from '../../shared';
import { solver } from './solver';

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

describe('2016 Day 21 Part 1 solver', () => {
  it('scrambles abcdefgh forward and round-trips cleanly in reverse', () => {
    expect(solver).toBeInstanceOf(ScramblerSolver);
    expect(solver.seed).toBe('abcdefgh');
    expect(solver.direction).toBe('forward');

    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('fbdecgha');

    const reverseSolver = new ScramblerSolver(result.answer, 'reverse');
    expect(executeSolver(reverseSolver, EXAMPLE_INPUT).answer).toBe('abcdefgh');
  });
});
