import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = '[9] [*9] [/2] [1->9] [oct] [bksp]';

describe('2026 day05 part2 solver', () => {
  it('solves the official 4-digit example to 35332647', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('35332647');
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('produces a bounded trace whose final running sum matches 35332647', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const steps = solver.trace!(parsed, { maxSteps: 12 });
    expect(steps.length).toBe(12);
    expect(steps[0]?.discoveredValue).toBe(0n);
    expect(steps.at(-1)?.runningSum).toBe(35332647n);
  });

  it('rejects malformed inputs cleanly', () => {
    expect(() => solver.parse('[bad]')).toThrow(/unknown/i);
  });
});
