import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const SYNTHETIC_PROGRAM = [
  'jio a, +6',
  'inc a',
  'tpl a',
  'tpl a',
  'tpl a',
  'jmp +4',
  'tpl a',
  'tpl a',
  'inc a',
  'jio a, +8',
  'inc b',
  'jie a, +4',
  'tpl a',
  'inc a',
  'jmp -5',
  'hlf a',
  'jmp -7',
].join('\n');

describe('2015 Day 23 Part 1 domain solver', () => {
  it('solves and traces programs starting with registers a = 0n and b = 0n', () => {
    const execution = executeSolver(solver, SYNTHETIC_PROGRAM);
    expect(execution.answer).toBe('111');

    const parsed = solver.parse(SYNTHETIC_PROGRAM);
    const frames = solver.trace(parsed);
    expect(frames[0]!.instruction).toBeNull();
    expect(frames[0]!.registers).toEqual({ a: 0n, b: 0n });
    expect(frames[frames.length - 1]!.halted).toBe(true);
    expect(frames[frames.length - 1]!.registers.b).toBe(111n);
  });
});
