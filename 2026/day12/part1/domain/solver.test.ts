import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'Room "T":', '', '92tt9', '2929t', 'TTt2T', 'ttt29', '99t9t', '', '##.##', '##..#', '..#..', '#...#', '##.##', '', '',
  'Room "t":', '', 't9tt9', '9t2tt', 't9t9t', 'tt22t', '9tt29', '', '##.##', '##..#', '..#..', '#..##', '##.##', '', '',
  'Room "9":', '', '92229', 'ttt9t', 't2ttt', 't9t29', '9tt9t', '', '##.##', '###.#', '..#..', '#.###', '##.##', '', '',
  'Room "2":', '', '92299', '222t2', '222t2', '9t222', '29229', '', '##.##', '#..##', '..#..', '##..#', '##.##',
].join('\n');

describe('2026 day12 part1 solver', () => {
  it('solves the official 8-expansion example to 19472200', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe(19472200n);
  });

  it('produces 9 trace frames across expansions 0 through 8', () => {
    const bp = solver.parse(EXAMPLE_INPUT);
    const trace = solver.trace?.(bp) ?? [];
    expect(trace).toHaveLength(9);
    expect(trace[0]!.distance).toBe(40n);
    expect(trace[8]!.distance).toBe(19472200n);
  });
});
