import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const ROTATED_SIX = [
  '..#....',
  '....#..',
  '.#....#',
  '...#...',
  '#....#.',
  '..#....',
  '....#..',
].join('\n');

describe('2026 Day 3 Part 2 solver', () => {
  it('counts rotated and axis-aligned squares and produces bounded trace frames', () => {
    expect(executeSolver(solver, ROTATED_SIX).answer).toBe(6);

    const grid = solver.parse(ROTATED_SIX);
    const frames = solver.trace(grid, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[frames.length - 1]!.totalSquares).toBe(6);
    expect(frames[frames.length - 1]!.activeSquare).not.toBeNull();
  });

  it('rejects malformed forest maps', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
