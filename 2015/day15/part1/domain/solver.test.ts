import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  'Butterscotch: capacity -1, durability -2, flavor 6, texture 3, calories 8',
  'Cinnamon: capacity 2, durability 3, flavor -2, texture -1, calories 3',
].join('\n');

describe('2015 Day 15 Part 1 solver', () => {
  it('solves the Butterscotch & Cinnamon example for 100 teaspoons and builds bounded trace', () => {
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('62842880');

    const trace = solver.trace(EXAMPLE_INPUT, { maxSteps: 4 });
    expect(trace).toHaveLength(4);
    expect(trace[0]!.stepIndex).toBe(0);
    expect(trace[3]!.stepIndex).toBe(3);
    expect(trace[3]!.evaluation.score).toBe(62842880);
  });

  it('rejects empty or invalid ingredient input', () => {
    expect(() => solver.solve('')).toThrow(/at least one ingredient/i);
    expect(() => solver.solve('Butterscotch has lots of flavor')).toThrow(/Invalid ingredient line/);
  });
});
