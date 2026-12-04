import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 5 Part 2 solver', () => {
  const examples = [
    'qjhvhtzxzqqjkmpb',
    'xxyxx',
    'uurcxstgmygtbstg',
    'ieodomkazucvgmuy',
  ].join('\n');

  it('counts nice strings across all 4 official Part 2 examples -> 2', () => {
    expect(solver.policy.id).toBe('v2');
    expect(executeSolver(solver, examples).answer).toBe('2');
  });

  it('produces a bounded trace ending at the final cumulative nice/naughty totals', () => {
    const frames = solver.trace(solver.parse(examples), { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]!.lineIndex).toBe(0);
    expect(frames[2]).toMatchObject({
      stepIndex: 2,
      lineIndex: 3,
      totalLines: 4,
      niceCount: 2,
      naughtyCount: 2,
    });
  });
});
