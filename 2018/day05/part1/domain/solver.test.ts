import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_POLYMER_INPUT } from '../../shared';
import { solver } from './index';

describe('2018 Day 5 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_POLYMER_INPUT).answer)).toBe(EXAMPLE_PART1_ANSWER);
    const chain = solver.parse(EXAMPLE_POLYMER_INPUT);
    expect(solver.solve(chain)).toBe(10);
  });

  it('produces bounded trace frames ending with reacted stack length 10', () => {
    const chain = solver.parse(EXAMPLE_POLYMER_INPUT);
    const frames = solver.trace(chain, { maxSteps: 5 });
    expect(frames.map((frame) => frame.scannedUnits)).toEqual([0, 4, 8, 12, 16]);
    expect(frames[4]?.stackLength).toBe(10);
    expect(frames[4]?.tailPreview).toBe('dabCBAcaDA');
  });

  it('rejects invalid input via parse', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('ab12cd')).toThrow(SyntaxError);
  });
});
