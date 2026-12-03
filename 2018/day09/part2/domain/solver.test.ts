import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_MARBLE_INPUT, playMarbleGame } from '../../shared';
import { solver } from './index';

describe('2018 Day 9 Part 2 solver', () => {
  it('solves the 100x scaled example (2500 marbles) to 22563', () => {
    const result = executeSolver(solver, EXAMPLE_MARBLE_INPUT);
    expect(result.answer).toBe(22563);
    expect(result.answer).toBe(playMarbleGame(9, 2500));
  });

  it('produces full and bounded traces and rejects invalid inputs', () => {
    const spec = solver.parse(EXAMPLE_MARBLE_INPUT);
    const full = solver.trace(spec);
    expect(full[0]?.marble).toBe(0);
    expect(full[full.length - 1]?.marble).toBe(2500);
    expect(full[full.length - 1]?.highScore).toBe(22563);

    const bounded = solver.trace(spec, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded[5]?.highScore).toBe(22563);

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.trace(spec, { maxSteps: 0 })).toThrow(RangeError);
  });
});
