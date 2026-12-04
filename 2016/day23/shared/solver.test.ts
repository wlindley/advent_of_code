import { describe, expect, it } from 'vitest';
import { runAssembunny } from '../../shared/assembunny';
import { DEFAULT_MAX_TRACE_FRAMES, DEFAULT_MAX_VM_STEPS, SafeCrackingSolver } from './solver';

const OFFICIAL_TGL_EXAMPLE = [
  'cpy 2 a',
  'tgl a',
  'tgl a',
  'tgl a',
  'cpy 1 a',
  'dec a',
  'dec a',
].join('\n');

// Synthetic self-modifying program computing a! + 12 for a >= 5.
const SYNTHETIC_FACTORIAL_TGL = [
  'cpy a b',
  'dec b',
  'cpy a d',
  'cpy 0 a',
  'cpy b c',
  'inc a',
  'dec c',
  'jnz c -2',
  'dec d',
  'jnz d -5',
  'dec b',
  'cpy b c',
  'cpy c d',
  'dec d',
  'inc c',
  'jnz d -2',
  'tgl c',
  'cpy -16 c',
  'jnz 1 c',
  'cpy 0 c',
  'jnz 12 d',
  'inc a',
  'inc d',
  'jnz d -2',
].join('\n');

describe('SafeCrackingSolver', () => {
  it('exposes initialRegisters and solves the official tgl example to "3"', () => {
    const solver = new SafeCrackingSolver(7);
    expect(solver.initialEggs).toBe(7);
    expect(solver.initialRegisters).toEqual({ a: 7, b: 0, c: 0, d: 0 });
    expect(Object.isFrozen(solver.initialRegisters)).toBe(true);

    const program = solver.parse(OFFICIAL_TGL_EXAMPLE);
    expect(solver.solve(program)).toBe('3');

    const unoptimized = runAssembunny(program, {
      initialRegisters: solver.initialRegisters,
      maxSteps: DEFAULT_MAX_VM_STEPS,
      enablePeephole: false,
      onOutput: null,
    });
    expect(String(unoptimized.registers.a)).toBe('3');
  });

  it('solves synthetic factorial+toggle program for 5 eggs (132) and 7 eggs (5052) matching peephole OFF', () => {
    for (const [eggs, expected] of [
      [5, '132'],
      [7, '5052'],
    ] as const) {
      const solver = new SafeCrackingSolver(eggs);
      const program = solver.parse(SYNTHETIC_FACTORIAL_TGL);
      expect(solver.solve(program)).toBe(expected);

      const direct = runAssembunny(program, {
        initialRegisters: solver.initialRegisters,
        maxSteps: DEFAULT_MAX_VM_STEPS,
        enablePeephole: false,
        onOutput: null,
      });
      expect(String(direct.registers.a)).toBe(expected);
    }
  });

  it('traces execution with peephole steps, enforces default and capped maxSteps', () => {
    const solver = new SafeCrackingSolver(5);
    const program = solver.parse(SYNTHETIC_FACTORIAL_TGL);

    const fullTrace = solver.trace(program);
    expect(fullTrace.length).toBeGreaterThan(1);
    expect(fullTrace.length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_FRAMES);
    expect(fullTrace[0]!.step).toBe(0);
    expect(fullTrace[fullTrace.length - 1]!.halted).toBe(true);
    expect(fullTrace[fullTrace.length - 1]!.registers.a).toBe(132);
    expect(fullTrace.some((f) => f.accelerated === 'mul-acc')).toBe(true);
    expect(fullTrace.some((f) => f.accelerated === 'add-loop')).toBe(true);

    const capped = solver.trace(program, { maxSteps: 6 });
    expect(capped).toHaveLength(6);
    expect(capped[capped.length - 1]!.registers.a).toBe(132);

    expect(() => solver.trace(program, { maxSteps: 0 })).toThrow(RangeError);
  });

  it('rejects non-safe-integer initialEggs and malformed program input', () => {
    expect(() => new SafeCrackingSolver(Number.NaN)).toThrow(RangeError);
    expect(() => new SafeCrackingSolver(1.5)).toThrow(RangeError);
    expect(() => new SafeCrackingSolver(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);

    const solver = new SafeCrackingSolver(7);
    expect(() => solver.parse('bad 1 a')).toThrow();
  });
});
