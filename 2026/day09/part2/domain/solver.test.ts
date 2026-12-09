import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  '..........',
  '.|.F..|...',
  '..|....-..',
  '...L.F-..J',
  'L...#...-.',
  '.....-...|',
  '..7#L..|..',
  '|.........',
  '..||..-.-.',
  '..........',
].join('\n');

describe('2026 day09 part2 solver', () => {
  it('solves the 10x10 official example to 2663193n', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe(2663193n);
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('traces deduction waves cleanly with final print time 2663193n', () => {
    const board = solver.parse(EXAMPLE_INPUT);
    const steps = solver.trace!(board, { maxSteps: 5 });
    expect(steps).toHaveLength(5);
    expect(steps.at(-1)?.printTimeSoFar).toBe(2663193n);
  });

  it('rejects empty inputs cleanly', () => {
    expect(() => solver.parse('  ')).toThrow(/empty/i);
  });
});
