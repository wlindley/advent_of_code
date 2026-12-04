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

describe('2015 Day 7 Part 2 solver', () => {
  it('feeds Pass 1 wire a back into wire b and re-evaluates wire a', () => {
    const result = executeSolver(solver, SAMPLE_CIRCUIT);
    expect(result.answer).toBe('456');
    expect(solver.trace(SAMPLE_CIRCUIT, { maxSteps: 5 })).toHaveLength(5);
  });

  it('rejects circuits missing override wire b', () => {
    expect(() => solver.solve('123 -> a')).toThrow(/unknown wire: b/i);
  });
});
