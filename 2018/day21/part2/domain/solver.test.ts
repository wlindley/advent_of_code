import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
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

describe('2018 Day 21 Part 2 solver', () => {
  it('finds the last unique halt candidate before cycle repeat and emits bounded trace', () => {
    expect(solver.mode).toBe('most-steps');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(62);

    const program = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(program, { maxSteps: 10 });
    expect(frames.length).toBeGreaterThan(0);
    const last = frames[frames.length - 1]!;
    expect(last.lastUniqueValue).toBe(62);
    expect(last.repeatValue).not.toBeNull();
  });

  it('rejects malformed #ip programs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
