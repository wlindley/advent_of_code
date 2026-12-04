import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART2_EXAMPLE = [
  'rro??',
  '?g',
  '?g???',
  '??r?????',
  '??g?',
  '??',
  'yy?v?o',
  '???v',
  'b?g??',
  '?y??v?or',
  '????r?o',
  '??',
  '?????',
  '?r??v?r',
].join('\n');

describe('2026 day04 part2 solver', () => {
  it('solves the 14-line concatenated example to 16', () => {
    const execution = executeSolver(solver, PART2_EXAMPLE);
    expect(execution.answer).toBe('16');
  });

  it('produces trace steps ending with the valid winning period', () => {
    const steps = solver.trace?.(PART2_EXAMPLE, { maxSteps: 6 });
    expect(steps).toHaveLength(6);
    const last = steps?.[5];
    expect(last?.period).toBe(16);
    expect(last?.valid).toBe(true);
    expect(last?.conflict).toBeNull();
  });

  it('rejects empty input', () => {
    expect(() => solver.solve('')).toThrow();
  });
});
