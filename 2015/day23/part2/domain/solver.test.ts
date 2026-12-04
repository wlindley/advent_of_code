import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_PROGRAM = [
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

describe('2015 Day 23 Part 2 domain solver', () => {
  it('solves and traces starting with register a = 1', () => {
    const execution = executeSolver(solver, EXAMPLE_PROGRAM);
    expect(execution.answer).toBe('6');

    const parsed = solver.parse(EXAMPLE_PROGRAM);
    const frames = solver.trace(parsed);
    expect(frames[0]!.registers.a).toBe(1n);
    expect(frames[frames.length - 1]!.halted).toBe(true);
    expect(frames[frames.length - 1]!.registers.b).toBe(6n);
  });
});
