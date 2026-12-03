import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'Before: [5, 3, 10, 0]', '11 0 1 3', 'After:  [5, 3, 10, 8]',
  'Before: [5, 0, 0, 0]', '12 0 100 3', 'After:  [5, 0, 0, 105]',
  'Before: [5, 3, 10, 0]', '13 0 1 3', 'After:  [5, 3, 10, 15]',
  'Before: [5, 0, 0, 0]', '14 0 100 3', 'After:  [5, 0, 0, 500]',
  'Before: [6, 3, 10, 0]', '15 0 1 3', 'After:  [6, 3, 10, 2]',
  'Before: [15, 0, 0, 0]', '0 0 6 3', 'After:  [15, 0, 0, 6]',
  'Before: [6, 3, 10, 0]', '1 0 1 3', 'After:  [6, 3, 10, 7]',
  'Before: [5, 0, 0, 0]', '2 0 10 3', 'After:  [5, 0, 0, 15]',
  'Before: [77, 0, 0, 0]', '3 0 99 3', 'After:  [77, 0, 0, 77]',
  'Before: [0, 0, 0, 0]', '4 99 99 3', 'After:  [0, 0, 0, 99]',
  'Before: [10, 2, 0, 0]', '5 5 1 3', 'After:  [10, 2, 0, 1]',
  'Before: [10, 2, 0, 0]', '6 0 5 3', 'After:  [10, 2, 0, 1]',
  'Before: [10, 2, 0, 0]', '7 0 1 3', 'After:  [10, 2, 0, 1]',
  'Before: [10, 5, 0, 0]', '8 5 1 3', 'After:  [10, 5, 0, 1]',
  'Before: [10, 5, 0, 0]', '9 0 10 3', 'After:  [10, 5, 0, 1]',
  'Before: [10, 10, 0, 0]', '10 0 1 3', 'After:  [10, 10, 0, 1]',
  '',
  '',
  '',
  '4 10 0 1',
  '4 5 0 2',
  '11 1 2 0',
  '12 0 7 0',
].join('\n');

describe('2018 Day 16 Part 2 solver', () => {
  it('deduces the 16-opcode bijection, executes the program, and emits bounded trace frames', () => {
    expect(solver.mode).toBe('run-program');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(22);

    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 10 });
    expect(frames).toHaveLength(10);
    expect(frames[frames.length - 1]!.resolvedCount).toBe(16);
    expect(frames[frames.length - 1]!.targetAnswer).toBe(22);
  });

  it('rejects malformed input', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
