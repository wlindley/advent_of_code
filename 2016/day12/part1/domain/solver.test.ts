import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const OFFICIAL_EXAMPLE = [
  'cpy 41 a',
  'inc a',
  'inc a',
  'dec a',
  'jnz a 2',
  'dec a',
].join('\n');

describe('2016 Day 12 Part 1 solver', () => {
  it('starts with all zero registers and solves the official example to 42', () => {
    expect(solver.initialRegisters).toEqual({ a: 0, b: 0, c: 0, d: 0 });
    const result = executeSolver(solver, OFFICIAL_EXAMPLE);
    expect(result.answer).toBe(42);
  });

  it('produces trace frames ending in halted register a = 42', () => {
    const program = solver.parse(OFFICIAL_EXAMPLE);
    const frames = solver.trace(program);
    expect(frames.length).toBeGreaterThan(1);
    expect(frames[frames.length - 1]!.halted).toBe(true);
    expect(frames[frames.length - 1]!.registers.a).toBe(42);
  });
});
