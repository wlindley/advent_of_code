import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  'Seed: abcde',
  'Password start: 60',
  'Password length: 8',
].join('\n');

describe('2026 day08 part1 solver', () => {
  it('solves the official example to dceacbed', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('dceacbed');
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('traces character backstepping cleanly with final password dceacbed', () => {
    const spec = solver.parse(EXAMPLE_INPUT);
    const steps = solver.trace!(spec, { maxSteps: 4 });
    expect(steps).toHaveLength(4);
    expect(steps.at(-1)?.passwordSoFar).toBe('dceacbed');
  });

  it('rejects empty inputs cleanly', () => {
    expect(() => solver.parse('  ')).toThrow(/empty/i);
  });
});
