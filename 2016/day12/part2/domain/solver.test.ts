import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const IGNITION_EXAMPLE = ['cpy 41 a', 'jnz c 2', 'jnz 1 2', 'inc a', 'inc a'].join('\n');

describe('2016 Day 12 Part 2 solver', () => {
  it('initializes c = 1, executes branch-on-c program -> 43, and emits trace frames', () => {
    expect(solver.initialRegisters).toEqual({ a: 0, b: 0, c: 1, d: 0 });
    expect(executeSolver(solver, IGNITION_EXAMPLE).answer).toBe(43);
    const program = solver.parse(IGNITION_EXAMPLE);
    const frames = solver.trace(program, { maxSteps: 10 });
    expect(frames[frames.length - 1]!.halted).toBe(true);
    expect(frames[frames.length - 1]!.registers.a).toBe(43);
  });
});
