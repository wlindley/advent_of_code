import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2015 Day 12 Part 1 solver', () => {
  it('sums all numbers regardless of "red" properties and produces bounded trace', () => {
    expect(solver.policy.mode).toBe('part1');
    expect(executeSolver(solver, '[1,2,3]').answer).toBe('6');
    expect(executeSolver(solver, '[1,{"c":"red","b":2},3]').answer).toBe('6');
    expect(executeSolver(solver, '[1,{"c":"red","b":2},3,{"a":4,"d":-1}]').answer).toBe('9');

    const trace = solver.trace('[1,{"c":"red","b":2},3]');
    expect(trace.map((s) => s.runningSum)).toEqual([1, 3, 6]);
  });
});
