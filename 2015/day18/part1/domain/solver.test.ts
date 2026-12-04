import { describe, expect, it } from 'vitest';
import { DEFAULT_STEPS, STANDARD_CORNER_POLICY } from '../../shared';
import { solver } from './index';

const AOC_EXAMPLE = [
  '.#.#.#',
  '...##.',
  '#....#',
  '..#...',
  '#.#..#',
  '####..',
].join('\n');

describe('2015 Day 18 Part 1 solver', () => {
  it('uses standard corner policy for 100 generations and solves the AoC example', () => {
    expect(solver.policy).toBe(STANDARD_CORNER_POLICY);
    expect(solver.generations).toBe(DEFAULT_STEPS);
    expect(solver.solve(AOC_EXAMPLE)).toBe('4');

    const trace = solver.trace(AOC_EXAMPLE, { maxSteps: 5 });
    expect(trace).toHaveLength(5);
    expect(trace[trace.length - 1]!.generation).toBe(100);
    expect(trace[trace.length - 1]!.litCount).toBe(4);
  });
});
