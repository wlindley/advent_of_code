import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_STARS_INPUT } from '../../shared';
import { solver } from './index';

describe('2018 Day 10 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(executeSolver(solver, EXAMPLE_STARS_INPUT).answer).toBe(EXAMPLE_PART1_ANSWER);
    const field = solver.parse(EXAMPLE_STARS_INPUT);
    expect(solver.solve(field)).toBe('HI');
  });

  it('produces bounded trace frames containing the aligned HI frame', () => {
    const field = solver.parse(EXAMPLE_STARS_INPUT);
    const frames = solver.trace(field, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    const aligned = frames.find((f) => f.isAligned);
    expect(aligned?.time).toBe(3);
    expect(aligned?.decodedMessage).toBe('HI');
  });

  it('rejects malformed input', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('not a star line')).toThrow(SyntaxError);
  });
});
