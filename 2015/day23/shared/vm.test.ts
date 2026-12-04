import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { ONE_INIT_POLICY, ZERO_INIT_POLICY, parseProgram } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TuringLockSolver,
  executeProgram,
  simulateProgramTrace,
  stepInstruction,
} from './vm';

const COLLATZ_PROGRAM = [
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

describe('2015 Day 23 VM', () => {
  it('executes the official simple register-a example', () => {
    const program = parseProgram('inc a\njio a, +2\ntpl a\ninc a');
    const result = executeProgram(program, ZERO_INIT_POLICY, 100);
    expect(result).toEqual({
      registers: { a: 2n, b: 0n },
      stepsExecuted: 3,
      peakA: 2n,
      finalPc: 4,
    });
  });

  it('distinguishes jio (jump ONLY if === 1n) from odd values != 1n and 0n', () => {
    const jioA = parseProgram('jio a, +5')[0]!;
    const jioB = parseProgram('jio b, +5')[0]!;

    expect(stepInstruction(jioA, 0, { a: 1n, b: 0n })).toEqual({
      nextPc: 5,
      registers: { a: 1n, b: 0n },
      jumped: true,
    });
    expect(stepInstruction(jioA, 0, { a: 3n, b: 0n })).toEqual({
      nextPc: 1,
      registers: { a: 3n, b: 0n },
      jumped: false,
    });
    expect(stepInstruction(jioA, 0, { a: 0n, b: 0n }).jumped).toBe(false);
    expect(stepInstruction(jioB, 2, { a: 0n, b: 1n })).toEqual({
      nextPc: 7,
      registers: { a: 0n, b: 1n },
      jumped: true,
    });
  });

  it('evaluates jie (jump if even) accurately for 0n, 1n, 2n, and 3n', () => {
    const jieB = parseProgram('jie b, +3')[0]!;

    expect(stepInstruction(jieB, 1, { a: 0n, b: 0n })).toEqual({
      nextPc: 4,
      registers: { a: 0n, b: 0n },
      jumped: true,
    });
    expect(stepInstruction(jieB, 1, { a: 0n, b: 2n }).jumped).toBe(true);
    expect(stepInstruction(jieB, 1, { a: 0n, b: 1n })).toEqual({
      nextPc: 2,
      registers: { a: 0n, b: 1n },
      jumped: false,
    });
    expect(stepInstruction(jieB, 1, { a: 0n, b: 3n }).jumped).toBe(false);
  });

  it('runs Collatz backward-jump program under both ZERO and ONE policies and handles negative pc halt', () => {
    const program = parseProgram(COLLATZ_PROGRAM);
    const zeroResult = executeProgram(program, ZERO_INIT_POLICY, 5_000);
    expect(zeroResult.registers).toEqual({ a: 1n, b: 111n });
    expect(zeroResult.peakA).toBe(9232n);

    const oneResult = executeProgram(program, ONE_INIT_POLICY, 5_000);
    expect(oneResult.registers).toEqual({ a: 1n, b: 6n });
    expect(oneResult.peakA).toBe(16n);

    const negExit = executeProgram(parseProgram('inc b\njmp -5'), ZERO_INIT_POLICY, 10);
    expect(negExit.finalPc).toBe(-4);
    expect(negExit.registers.b).toBe(1n);
  });

  it('preserves full precision on registers exceeding Number.MAX_SAFE_INTEGER', () => {
    const huge = 1n << 70n;
    const hugePolicy = { mode: 'one' as const, label: 'Huge', initialRegisters: { a: huge, b: 0n } };
    const program = parseProgram('inc a\ntpl a\nhlf a\njie a, +2\ninc b');
    const result = executeProgram(program, hugePolicy, 20);
    const expectedA = ((huge + 1n) * 3n) / 2n;
    expect(result.registers.a).toBe(expectedA);
    expect(result.registers.b).toBe(1n);
  });

  it('guards against infinite loops and invalid maxExecSteps values', () => {
    const loop = parseProgram('jmp +0');
    expect(() => executeProgram(loop, ZERO_INIT_POLICY, 10)).toThrow(
      'Program exceeded maximum execution step limit.',
    );
    expect(() => executeProgram(loop, ZERO_INIT_POLICY, 0)).toThrow(RangeError);
    expect(() => executeProgram(loop, ZERO_INIT_POLICY, 1.5)).toThrow(RangeError);
  });

  it('simulates bounded execution traces and log-scaled aSeries for visualization', () => {
    const full = simulateProgramTrace(COLLATZ_PROGRAM, ONE_INIT_POLICY, DEFAULT_MAX_TRACE_STEPS);
    expect(full.result.registers.b).toBe(6n);
    expect(full.totalFrames).toBe(full.result.stepsExecuted + 1);
    expect(full.frames.length).toBe(full.totalFrames);
    expect(full.frames[0]!.instruction).toBeNull();
    expect(full.frames[0]!.halted).toBe(false);
    expect(full.frames[full.frames.length - 1]!.halted).toBe(true);
    expect(full.aSeries.length).toBe(full.frames.length);

    const capped = simulateProgramTrace(COLLATZ_PROGRAM, ZERO_INIT_POLICY, 12);
    expect(capped.frames.length).toBe(12);
    expect(capped.aSeries.length).toBe(12);
    expect(capped.frames[0]!.step).toBe(0);
    expect(capped.frames[11]!.halted).toBe(true);

    const single = simulateProgramTrace('inc a\njmp +1', ZERO_INIT_POLICY, 1);
    expect(single.frames.length).toBe(1);
    expect(single.frames[0]!.halted).toBe(true);

    expect(() => simulateProgramTrace('inc a', ZERO_INIT_POLICY, 0)).toThrow(RangeError);
  });

  it('implements TuringLockSolver parse, formatAnswer, solve, and trace', () => {
    expect(() => new TuringLockSolver(ZERO_INIT_POLICY, 0)).toThrow(RangeError);
    const solver = new TuringLockSolver(ZERO_INIT_POLICY, 10_000);
    const execution = executeSolver(solver, COLLATZ_PROGRAM);
    expect(execution.answer).toBe('111');

    const parsed = solver.parse(COLLATZ_PROGRAM);
    const defaultTrace = solver.trace(parsed);
    expect(defaultTrace.length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    expect(defaultTrace[defaultTrace.length - 1]!.registers.b).toBe(111n);

    const cappedTrace = solver.trace(parsed, { maxSteps: 5 });
    expect(cappedTrace.length).toBe(5);
  });
});
