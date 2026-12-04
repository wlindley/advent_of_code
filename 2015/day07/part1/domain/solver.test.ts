import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_CIRCUIT = [
  '123 -> x',
  '456 -> b',
  'x AND b -> d',
  'x OR b -> e',
  'x LSHIFT 2 -> f',
  'b RSHIFT 2 -> g',
  'NOT x -> h',
  'NOT b -> i',
  'i -> a',
].join('\n');

describe('2015 Day 7 Part 1 solver', () => {
  it('solves wire a across all six gate types using DirectCircuitPolicy', () => {
    const result = executeSolver(solver, SAMPLE_CIRCUIT);
    expect(result.answer).toBe('65079');
    expect(solver.trace(SAMPLE_CIRCUIT, { maxSteps: 5 })).toHaveLength(5);
  });

  it('rejects circuits missing wire a', () => {
    expect(() => solver.solve('123 -> x')).toThrow(/unknown wire: a/i);
  });
});
