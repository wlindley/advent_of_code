import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_GRID = [
  '.#.#.#',
  '...##.',
  '#....#',
  '..#...',
  '#.#..#',
  '####..',
].join('\n');

describe('2015 Day 18 Part 2 solver', () => {
  it('simulates 100 steps with four stuck corners on the 6x6 AoC grid', () => {
    const result = executeSolver(solver, SAMPLE_GRID);
    expect(result.answer).toBe('7');
    expect(solver.trace(SAMPLE_GRID, { maxSteps: 5 })).toHaveLength(5);
  });

  it('rejects jagged grids', () => {
    expect(() => solver.solve('#.\n#')).toThrow(/row/i);
  });
});
