import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_PROGRAM = [
  '#ip 0',
  'seti 5 0 1',
  'seti 6 0 2',
  'addi 0 1 0',
  'addr 1 2 3',
  'setr 1 0 0',
  'seti 8 0 4',
  'seti 9 0 5',
].join('\n');

describe('2018 Day 19 Part 1 solver', () => {
  it('solves and traces the official 7-instruction example to 6', () => {
    expect(solver.mode).toBe('r0-zero');
    expect(solver.policyLabel).toBe('Initial R0 = 0');
    expect(executeSolver(solver, EXAMPLE_PROGRAM).answer).toBe(6);

    const program = solver.parse(EXAMPLE_PROGRAM);
    const frames = solver.trace(program, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.halted).toBe(true);
    expect(frames[2]!.regs[0]).toBe(6);
  });

  it('rejects malformed wrist-device inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
