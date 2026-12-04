import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_INGREDIENTS = [
  'Butterscotch: capacity -1, durability -2, flavor 6, texture 3, calories 8',
  'Cinnamon: capacity 2, durability 3, flavor -2, texture -1, calories 3',
].join('\n');

describe('2015 Day 15 Part 2 solver', () => {
  it('computes the highest-scoring 500-calorie cookie for the AoC sample', () => {
    const result = executeSolver(solver, SAMPLE_INGREDIENTS);
    expect(result.answer).toBe('57600000');
    expect(solver.trace(SAMPLE_INGREDIENTS, { maxSteps: 5 }).length).toBeGreaterThanOrEqual(1);
  });

  it('rejects invalid ingredient definitions', () => {
    expect(() => solver.solve('Sugar: sweet')).toThrow(/ingredient/i);
  });
});
