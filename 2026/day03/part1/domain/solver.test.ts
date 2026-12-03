import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const FIVE_SQUARE_MAP = [
  '#.#.#',
  '.....',
  '#.#.#',
  '.....',
  '#.#.#',
].join('\n');

const THIRTY_SQUARE_MAP = [
  '#####',
  '#####',
  '#####',
  '#####',
  '#####',
].join('\n');

describe('2026 day03 part1 solver', () => {
  it('solves official examples via executeSolver', () => {
    expect(executeSolver(solver, FIVE_SQUARE_MAP).answer).toBe(5);
    expect(executeSolver(solver, THIRTY_SQUARE_MAP).answer).toBe(30);
    expect(executeSolver(solver, '#..#\n.##.\n.##.\n#..#').answer).toBe(2);
  });

  it('produces bounded trace frames using default and explicit maxSteps', () => {
    const grid = solver.parse(THIRTY_SQUARE_MAP);
    const full = solver.trace!(grid);
    expect(full).toHaveLength(30);
    expect(full[29]!.discoveredCount).toBe(30);
    expect(full[29]!.activeSquare?.isAxisAligned).toBe(true);

    const bounded = solver.trace!(grid, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded[5]!.discoveredCount).toBe(30);
  });
});
