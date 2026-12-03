import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const OFFICIAL_EXAMPLE = ['aa bb cc dd ee', 'aa bb cc dd aa', 'aa bb cc dd aaa'].join('\n');

describe('2017 Day 4 Part 1 solver', () => {
  it('uses EXACT_WORD_POLICY and solves the official Part 1 examples as 2', () => {
    expect(solver.mode).toBe('exact-word');
    expect(solver.policyLabel).toBe('Exact Word Uniqueness');
    const result = executeSolver(solver, OFFICIAL_EXAMPLE);
    expect(result.answer).toBe(2);
  });

  it('produces bounded trace frames ending with 2 valid and 1 rejected', () => {
    const frames = solver.trace(solver.parse(OFFICIAL_EXAMPLE), { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.validCount).toBe(2);
    expect(frames[2]!.invalidCount).toBe(1);
  });
});
