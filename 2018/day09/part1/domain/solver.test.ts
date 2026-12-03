import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_MARBLE_INPUT, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 9 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_MARBLE_INPUT).answer)).toBe(EXAMPLE_PART1_ANSWER);
    const spec = solver.parse(EXAMPLE_MARBLE_INPUT);
    expect(solver.solve(spec)).toBe(Number(EXAMPLE_PART1_ANSWER));
  });

  it('produces bounded trace frames ending at score 32', () => {
    const spec = solver.parse(EXAMPLE_MARBLE_INPUT);
    const frames = solver.trace(spec, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[0]?.marble).toBe(0);
    expect(frames[4]?.marble).toBe(25);
    expect(frames[4]?.highScore).toBe(32);
  });

  it('rejects malformed input', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('not a valid spec')).toThrow(SyntaxError);
  });
});
