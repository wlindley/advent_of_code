import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2015 Day 11 Part 1 solver', () => {
  it('finds the next valid password for AoC examples and produces bounded trace', () => {
    expect(solver.rotations).toBe(1);
    expect(executeSolver(solver, 'abcdefgh').answer).toBe('abcdffaa');
    expect(executeSolver(solver, 'ghijklmn').answer).toBe('ghjaabcc');

    const trace = solver.trace('abcdefgh', { maxSteps: 12 });
    expect(trace).toHaveLength(12);
    expect(trace.at(-1)?.audit.password).toBe('abcdffaa');
  });
});
