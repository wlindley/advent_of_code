import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  'A is at 10606,13707',
  'B is +17,-161 from A',
  'C is -91,+60 from D',
  'E is at 10379,13888',
  'G is +0,-0 from H',
  'SHOVEL is between F and C',
  'F is at 9960,13817',
  'D is between E and B',
].join('\n');

describe('2026 day07 part1 solver', () => {
  it('solves the official example to 10185,13797', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('10185,13797');
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('traces dependency resolution with final answer 10185,13797', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const steps = solver.trace!(parsed, { maxSteps: 4 });
    expect(steps.length).toBe(4);
    expect(steps.at(-1)?.answerSoFar).toBe('10185,13797');
  });

  it('rejects empty inputs cleanly', () => {
    expect(() => solver.parse('  ')).toThrow(/empty/i);
  });
});
