import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2015 Day 12 Part 2 solver', () => {
  it('sums numbers while pruning objects containing a "red" property value', () => {
    const sample = '[1,{"c":"red","b":2},3,{"a":4,"d":-1}]';
    const result = executeSolver(solver, sample);
    expect(result.answer).toBe('7');
    expect(solver.trace(sample, { maxSteps: 10 }).some((s) => s.kind === 'pruned-object')).toBe(true);
  });

  it('keeps arrays containing "red" intact', () => {
    expect(solver.solve('[1,"red",5]')).toBe('6');
  });
});
