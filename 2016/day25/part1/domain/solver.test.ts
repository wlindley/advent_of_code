import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import {
  DEFAULT_MAX_CANDIDATE_A,
  DEFAULT_MAX_OUTPUTS,
  DEFAULT_MAX_VM_STEPS,
} from '../../shared';
import { solver } from './solver';

const SYNTHETIC_CLOCK_EXAMPLE = [
  'cpy a d',
  'cpy 6 c',
  'inc d',
  'dec c',
  'jnz c -2',
  'cpy d a',
  'cpy a b',
  'cpy 0 a',
  'cpy 2 c',
  'jnz b 2',
  'jnz 1 6',
  'dec b',
  'dec c',
  'jnz c -4',
  'inc a',
  'jnz 1 -7',
  'dec c',
  'jnz c 3',
  'out 1',
  'jnz 1 2',
  'out 0',
  'jnz a -15',
  'jnz 1 -17',
].join('\n');

describe('2016 Day 25 Part 1 solver', () => {
  it('uses default search bounds and solves the synthetic clock program to "4"', () => {
    expect(solver.maxCandidateA).toBe(DEFAULT_MAX_CANDIDATE_A);
    expect(solver.maxVmSteps).toBe(DEFAULT_MAX_VM_STEPS);
    expect(solver.maxOutputs).toBe(DEFAULT_MAX_OUTPUTS);

    const result = executeSolver(solver, SYNTHETIC_CLOCK_EXAMPLE);
    expect(result.answer).toBe('4');
  });

  it('produces candidate trace ending in a proven clock cycle', () => {
    const program = solver.parse(SYNTHETIC_CLOCK_EXAMPLE);
    const frames = solver.trace(program);
    expect(frames).toHaveLength(4);
    expect(frames[3]!.initialA).toBe(4);
    expect(frames[3]!.valid).toBe(true);
    expect(frames[3]!.reason).toBe('cycle-proven');
    expect(frames[3]!.cyclePeriod).toBe(4);
  });
});
