import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  '.#.#...|#.',
  '.....#|##|',
  '.|..|...#.',
  '..|#.....#',
  '#.#|||#|#|',
  '...#.||...',
  '.|....|...',
  '||...#|.#|',
  '|.||||..|.',
  '...#.|..|.',
].join('\n');

describe('2018 Day 18 Part 1 solver', () => {
  it('computes total resource value after 10 minutes for the official example', () => {
    expect(solver.mode).toBe('ten-minutes');
    expect(solver.policyLabel).toBe('10 Minutes');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(1147);

    const area = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(area, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[4]!.area.resourceValue).toBe(1147);
  });

  it('rejects malformed lumber area inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
