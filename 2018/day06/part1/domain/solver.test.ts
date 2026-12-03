import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_COORDS_INPUT, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 6 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_COORDS_INPUT).answer)).toBe(EXAMPLE_PART1_ANSWER);
    const field = solver.parse(EXAMPLE_COORDS_INPUT);
    expect(solver.solve(field)).toBe(17);
  });

  it('produces bounded progressive Voronoi trace frames ending at area 17', () => {
    const field = solver.parse(EXAMPLE_COORDS_INPUT);
    const frames = solver.trace(field, { maxSteps: 3 });
    expect(frames.map((frame) => frame.revealCount)).toEqual([1, 4, 6]);
    expect(frames[2]?.largestFiniteArea).toBe(17);
    expect(frames[2]?.bestPointId).toBe(4);
  });

  it('rejects invalid input via parse and all-infinite fields via solve', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('1, 1\nbad')).toThrow(SyntaxError);
    expect(() => solver.solve(solver.parse('0, 0\n4, 4'))).toThrow(RangeError);
  });
});
