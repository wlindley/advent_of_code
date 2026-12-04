import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_HOH = ['e => H', 'e => O', 'H => HO', 'H => OH', 'O => HH', '', 'HOH'].join('\n');
const SAMPLE_HOHOHO = ['e => H', 'e => O', 'H => HO', 'H => OH', 'O => HH', '', 'HOHOHO'].join('\n');

describe('2015 Day 19 Part 2 solver', () => {
  it('computes minimum synthesis steps from e for HOH (3) and HOHOHO (6)', () => {
    expect(executeSolver(solver, SAMPLE_HOH).answer).toBe('3');
    expect(executeSolver(solver, SAMPLE_HOHOHO).answer).toBe('6');
    const trace = solver.trace(solver.parse(SAMPLE_HOHOHO), { maxSteps: 4 });
    expect(trace).toHaveLength(4);
    expect(trace[trace.length - 1]!.tokens.join('')).toBe('HOHOHO');
  });

  it('rejects unreachable molecules', () => {
    const unreachable = ['e => H', 'H => HO', '', 'OO'].join('\n');
    expect(() => executeSolver(solver, unreachable)).toThrow(/cannot be synthesized/i);
  });
});
