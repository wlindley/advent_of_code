import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DEFAULT_STEPS,
  STANDARD_CORNER_POLICY,
  STUCK_CORNERS_POLICY,
  YardLifeSolver,
} from './index';

const AOC_EXAMPLE = [
  '.#.#.#',
  '...##.',
  '#....#',
  '..#...',
  '#.#..#',
  '####..',
].join('\n');

describe('YardLifeSolver', () => {
  it('solves standard and stuck-corners policies with default and custom generations', () => {
    const part1 = new YardLifeSolver(STANDARD_CORNER_POLICY, DEFAULT_STEPS);
    expect(Object.isFrozen(part1)).toBe(true);
    expect(part1.parse(AOC_EXAMPLE)).toBe(AOC_EXAMPLE);
    expect(part1.solve(AOC_EXAMPLE)).toBe('4');

    const part2 = new YardLifeSolver(STUCK_CORNERS_POLICY, 5);
    expect(part2.solve(AOC_EXAMPLE)).toBe('17');
  });

  it('produces bounded trace steps using default and explicit maxSteps', () => {
    const solver = new YardLifeSolver(STANDARD_CORNER_POLICY, DEFAULT_STEPS);
    const defaultTrace = solver.trace(AOC_EXAMPLE);
    expect(defaultTrace).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(defaultTrace[0]!.generation).toBe(0);
    expect(defaultTrace[defaultTrace.length - 1]!.generation).toBe(DEFAULT_STEPS);
    expect(defaultTrace[defaultTrace.length - 1]!.litCount).toBe(4);

    const bounded = solver.trace(AOC_EXAMPLE, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded.map((s) => s.generation)).toEqual([0, 20, 40, 60, 80, 100]);
  });

  it('rejects negative or non-integer generations and invalid maxSteps', () => {
    expect(() => new YardLifeSolver(STANDARD_CORNER_POLICY, -1)).toThrow(RangeError);
    expect(() => new YardLifeSolver(STANDARD_CORNER_POLICY, 2.5)).toThrow(RangeError);
    const solver = new YardLifeSolver(STANDARD_CORNER_POLICY, 4);
    expect(() => solver.trace(AOC_EXAMPLE, { maxSteps: 0 })).toThrow(RangeError);
  });
});
