import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { OFFICIAL_EXAMPLE_4, OFFICIAL_EXAMPLE_4_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2019 Day 22 Part 1 solver', () => {
  it('solves Official Example 4 via executeSolver', () => {
    const result = executeSolver(solver, OFFICIAL_EXAMPLE_4);
    expect(result.answer).toBe(OFFICIAL_EXAMPLE_4_PART1_ANSWER);
  });

  it('produces bounded trace frames and rejects invalid scripts', () => {
    const script = solver.parse(OFFICIAL_EXAMPLE_4);
    const frames = solver.trace(script, { maxSteps: 6 });
    expect(frames.length).toBe(6);
    expect(frames[0]?.phase).toBe('initial');
    expect(frames[5]?.phase).toBe('compose');
    expect(solver.policy.evaluate(frames[5]!.map)).toBe(OFFICIAL_EXAMPLE_4_PART1_ANSWER);

    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('invalid shuffle')).toThrow(SyntaxError);
  });
});
