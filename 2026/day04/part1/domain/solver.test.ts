import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'rgbrgbrgbr',
  '?rv',
  'o??v???y',
  '??bg?v??',
  '??b?????',
  '???',
].join('\n');

describe('2026 day04 part1 solver', () => {
  it('sums minimum periods for the 6-line example to 16', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('16');
  });

  it('produces trace steps via the exported solver instance', () => {
    const steps = solver.trace?.(EXAMPLE_INPUT, { maxSteps: 2 });
    expect(steps).toHaveLength(2);
    expect(steps?.[1]?.cumulativeInstructions).toBe(16);
  });

  it('rejects empty input', () => {
    expect(() => solver.solve('')).toThrow();
  });
});
