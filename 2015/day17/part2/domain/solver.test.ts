import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_CONTAINERS = ['120', '90', '60', '30', '30'].join('\n');

describe('2015 Day 17 Part 2 solver', () => {
  it('counts minimum-container combinations reaching 150 liters', () => {
    const result = executeSolver(solver, SAMPLE_CONTAINERS);
    expect(result.answer).toBe('3');
    expect(solver.trace(SAMPLE_CONTAINERS, { maxSteps: 4 })).toHaveLength(4);
  });

  it('rejects non-positive container capacities', () => {
    expect(() => solver.solve('0')).toThrow(/positive integer/i);
  });
});
