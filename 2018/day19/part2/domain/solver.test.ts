import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  '#ip 0',
  'seti 5 0 1',
  'seti 6 0 2',
  'addi 0 1 0',
  'addr 1 2 3',
  'setr 1 0 0',
  'seti 8 0 4',
  'seti 9 0 5',
].join('\n');

describe('2018 Day 19 Part 2 solver', () => {
  it('runs with initial R0 = 1 and emits bounded execution trace frames', () => {
    expect(solver.mode).toBe('r0-one');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(6);

    const program = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(program, { maxSteps: 10 });
    expect(frames.length).toBeGreaterThan(0);
    expect(frames[frames.length - 1]!.regs[0]).toBe(6);
  });

  it('rejects malformed #ip programs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
