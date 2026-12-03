import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART1_EXAMPLE = ['Before: [3, 2, 1, 1]', '9 2 1 2', 'After:  [3, 2, 2, 1]'].join('\n');

const MULTI_SAMPLE = [
  PART1_EXAMPLE,
  '',
  'Before: [0, 0, 0, 0]',
  '4 99 99 3',
  'After:  [0, 0, 0, 99]',
].join('\n');

describe('2018 Day 16 Part 1 solver', () => {
  it('counts samples matching 3 or more opcodes and emits bounded traces', () => {
    expect(solver.mode).toBe('count-ambiguous');
    expect(solver.policyLabel).toBe('Ambiguous Samples (>= 3)');
    expect(executeSolver(solver, PART1_EXAMPLE).answer).toBe(1);

    const parsed = solver.parse(MULTI_SAMPLE);
    expect(solver.solve(parsed)).toBe(1);

    const frames = solver.trace(parsed);
    expect(frames).toHaveLength(2);
    expect(frames[1]!.targetAnswer).toBe(1);

    const capped = solver.trace(parsed, { maxSteps: 1 });
    expect(capped).toHaveLength(1);
    expect(capped[0]!.targetAnswer).toBe(1);
  });

  it('rejects malformed inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
    expect(() => solver.parse('Before: [1, 2, 3]\n0 0 0 0\nAfter: [1, 2, 3, 4]')).toThrow(SyntaxError);
  });
});
