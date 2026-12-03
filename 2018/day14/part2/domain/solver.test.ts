import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2018 Day 14 Part 2 solver', () => {
  it('solves all official sequence-prefix examples including leading zeros', () => {
    expect(solver.mode).toBe('first-match');
    expect(executeSolver(solver, '51589').answer).toBe('9');
    expect(executeSolver(solver, '01245').answer).toBe('5');
    expect(executeSolver(solver, '92510').answer).toBe('18');
    expect(executeSolver(solver, '59414').answer).toBe('2018');

    const spec = solver.parse('51589');
    const frames = solver.trace(spec, { maxSteps: 10 });
    expect(frames.length).toBeGreaterThan(0);
    expect(frames[frames.length - 1]!.highlightStart).toBe(9);
  });

  it('rejects malformed recipe inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
