import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = '[9] [*9] [/2] [1->9] [oct] [bksp]';

describe('2026 day05 part1 solver', () => {
  it('solves the official 6-button example to 4268', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('4268');
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('produces a valid trace whose final running sum matches the Part 1 answer', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const steps = solver.trace!(parsed, { maxSteps: 10 });
    expect(steps.length).toBe(10);
    expect(steps[0]?.discoveredValue).toBe(0n);
    expect(steps.at(-1)?.runningSum).toBe(4268n);
  });

  it('rejects empty inputs cleanly', () => {
    expect(() => solver.parse('   ')).toThrow(/empty/i);
  });
});
