import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  '7-8',
  '6-9,8',
  '1-4,6',
  '5-7,6,2',
  '9-2,4',
  '3-1',
  '8-3',
].join('\n');

describe('2026 day06 part2 solver', () => {
  it('solves the official 3x3 calibrated example to 12,22', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('12,22');
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('traces grid unfolding cleanly with final answer 12,22', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const steps = solver.trace!(parsed, { maxSteps: 5 });
    expect(steps.length).toBe(5);
    expect(steps.at(-1)?.answerSoFar).toBe('12,22');
  });

  it('rejects empty manuals cleanly', () => {
    expect(() => solver.parse('')).toThrow(/empty/i);
  });
});
