import { describe, expect, it } from 'vitest';
import { MonorailSolver } from './solver';

const EXAMPLE_PROGRAM = [
  'cpy 41 a',
  'inc a',
  'inc a',
  'dec a',
  'jnz a 2',
  'dec a',
].join('\n');

const LOOP_PROGRAM = [
  'cpy 1 a',
  'cpy 1 b',
  'cpy 5 d',
  'jnz c 2',
  'jnz 1 5',
  'cpy 7 c',
  'inc d',
  'dec c',
  'jnz c -2',
  'cpy a c',
  'inc a',
  'dec b',
  'jnz b -2',
  'cpy c b',
  'dec d',
  'jnz d -6',
].join('\n');

describe('MonorailSolver', () => {
  it('exposes initialRegisters and solves the official example to 42', () => {
    const initial = Object.freeze({ a: 0, b: 0, c: 0, d: 0 });
    const solver = new MonorailSolver(initial);
    expect(solver.initialRegisters).toBe(initial);

    const parsed = solver.parse(EXAMPLE_PROGRAM);
    expect(solver.solve(parsed)).toBe(42);
  });

  it('produces different results based on initial register c', () => {
    const part1 = new MonorailSolver({ a: 0, b: 0, c: 0, d: 0 });
    const part2 = new MonorailSolver({ a: 0, b: 0, c: 1, d: 0 });
    const parsed = part1.parse(LOOP_PROGRAM);
    expect(part1.solve(parsed)).toBe(13);
    expect(part2.solve(parsed)).toBe(377);
  });

  it('produces bounded trace frames and validates trace maxSteps', () => {
    const solver = new MonorailSolver({ a: 0, b: 0, c: 0, d: 0 });
    const parsed = solver.parse(LOOP_PROGRAM);

    const defaultFrames = solver.trace(parsed);
    expect(defaultFrames.length).toBeGreaterThan(1);
    expect(defaultFrames[0]!.step).toBe(0);
    expect(defaultFrames[defaultFrames.length - 1]!.halted).toBe(true);
    expect(defaultFrames[defaultFrames.length - 1]!.registers.a).toBe(13);
    expect(defaultFrames.some((f) => f.accelerated === 'add-loop')).toBe(true);

    const capped = solver.trace(parsed, { maxSteps: 5 });
    expect(capped).toHaveLength(5);
    expect(capped[capped.length - 1]!.registers.a).toBe(13);

    expect(() => solver.trace(parsed, { maxSteps: 0 })).toThrow(RangeError);
  });
});
