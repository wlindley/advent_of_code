import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2018 Day 14 Part 1 solver', () => {
  it('solves all official Part 1 examples and produces bounded trace frames', () => {
    expect(solver.mode).toBe('next-ten');
    expect(solver.policyLabel).toBe('Next 10 Scores (Part 1)');
    expect(executeSolver(solver, '9').answer).toBe('5158916779');
    expect(executeSolver(solver, '5').answer).toBe('0124515891');
    expect(executeSolver(solver, '18').answer).toBe('9251071085');
    expect(executeSolver(solver, '2018').answer).toBe('5941429882');

    const spec = solver.parse('2018');
    const frames = solver.trace(spec, { maxSteps: 10 });
    expect(frames).toHaveLength(10);
    expect(frames[frames.length - 1]!.answerSoFar).toBe('5941429882');
  });

  it('rejects malformed recipe inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
    expect(() => solver.parse('abc')).toThrow(SyntaxError);
  });
});
