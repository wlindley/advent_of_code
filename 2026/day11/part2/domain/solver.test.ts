import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_PROGRAM = [
  'acc = acc + 48 if acc < 460',
  'acc = 1538 - acc',
  'acc = 2109 - acc if acc > 1055',
  'acc = acc + 513',
  'acc = acc + -8 if acc > 1554',
  'acc = 3937 - acc',
  'acc = 4773 - acc if acc > 2385',
  'acc = acc + 1 if acc > 2380',
  'acc = 4765 - acc if acc < 2382',
  'acc = acc + -1 if acc < 2384',
  'acc = 4769 - acc if acc < 2385',
  'acc = acc + -359',
].join('\n');

describe('2026 day11 part2 solver', () => {
  it('solves the 12-line official example to 40n preimage locations', () => {
    const execution = executeSolver(solver, EXAMPLE_PROGRAM);
    expect(execution.answer).toBe(40n);
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('traces backward interval inversion ending at metricValue 40n', () => {
    const program = solver.parse(EXAMPLE_PROGRAM);
    const steps = solver.trace!(program, { maxSteps: 6 });
    expect(steps).toHaveLength(6);
    expect(steps.at(-1)?.metricValue).toBe(40n);
  });

  it('rejects empty inputs cleanly', () => {
    expect(() => solver.parse('  ')).toThrow(/empty/i);
  });
});
