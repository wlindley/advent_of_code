import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const OFFICIAL_EXAMPLE = [
  'cpy 2 a',
  'tgl a',
  'tgl a',
  'tgl a',
  'cpy 1 a',
  'dec a',
  'dec a',
].join('\n');

describe('2016 Day 23 Part 2 solver', () => {
  it('initializes with 12 eggs in register a and solves the official example to "3"', () => {
    expect(solver.initialEggs).toBe(12);
    expect(solver.initialRegisters).toEqual({ a: 12, b: 0, c: 0, d: 0 });
    const result = executeSolver(solver, OFFICIAL_EXAMPLE);
    expect(result.answer).toBe('3');
  });

  it('produces trace frames ending in halted register a = 3', () => {
    const program = solver.parse(OFFICIAL_EXAMPLE);
    const frames = solver.trace(program);
    expect(frames.length).toBeGreaterThan(1);
    expect(frames[frames.length - 1]!.halted).toBe(true);
    expect(frames[frames.length - 1]!.registers.a).toBe(3);
  });
});
