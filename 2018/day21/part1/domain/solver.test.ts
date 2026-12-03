import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const SYNTHETIC_EXAMPLE = [
  '#ip 4',
  'seti 123 0 3',
  'bani 3 456 3',
  'eqri 3 72 3',
  'addr 3 4 4',
  'seti 0 0 4',
  'seti 0 0 3',
  'bori 3 16 2',
  'seti 13 0 3',
  'bani 2 7 5',
  'addr 3 5 3',
  'bani 3 63 3',
  'muli 3 5 3',
  'bani 3 63 3',
  'gtir 8 2 5',
  'addr 5 4 4',
  'addi 4 1 4',
  'seti 27 0 4',
  'seti 0 0 5',
  'addi 5 1 1',
  'muli 1 8 1',
  'gtrr 1 2 1',
  'addr 1 4 4',
  'addi 4 1 4',
  'seti 25 0 4',
  'addi 5 1 5',
  'seti 17 0 4',
  'setr 5 0 2',
  'seti 7 0 4',
  'eqrr 3 0 5',
  'addr 5 4 4',
  'seti 5 0 4',
].join('\n');

describe('2018 Day 21 Part 1 solver', () => {
  it('solves and traces the synthetic Day 21 program to first halt candidate 15', () => {
    expect(solver.mode).toBe('fewest-steps');
    expect(solver.policyLabel).toBe('Fewest Steps (First Halt Value)');
    expect(executeSolver(solver, SYNTHETIC_EXAMPLE).answer).toBe(15);

    const program = solver.parse(SYNTHETIC_EXAMPLE);
    const frames = solver.trace(program, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[5]!.firstValue).toBe(15);
    expect(frames[5]!.ip).toBe(28);
  });

  it('rejects malformed programs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
