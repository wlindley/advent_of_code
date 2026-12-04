import { describe, expect, it } from 'vitest';
import { parseAssembunnyProgram } from './parser';
import type { AssembunnyRunOptions, RegisterState } from './types';
import { runAssembunny, traceAssembunny } from './vm';

const ZERO_REGS: RegisterState = Object.freeze({ a: 0, b: 0, c: 0, d: 0 });

function makeOptions(overrides: Partial<AssembunnyRunOptions>): AssembunnyRunOptions {
  return {
    initialRegisters: overrides.initialRegisters ?? ZERO_REGS,
    maxSteps: overrides.maxSteps ?? 100_000,
    enablePeephole: overrides.enablePeephole ?? true,
    onOutput: overrides.onOutput ?? null,
  };
}

describe('Assembunny VM', () => {
  it('executes basic cpy, inc, dec, and jnz instructions', () => {
    const program = parseAssembunnyProgram([
      'cpy 41 a',
      'inc a',
      'inc a',
      'dec a',
      'jnz a 2',
      'dec a',
      'jnz 0 99',
    ].join('\n'));

    const res = runAssembunny(program, makeOptions({ enablePeephole: false }));
    expect(res).toEqual({
      registers: { a: 42, b: 0, c: 0, d: 0 },
      steps: 6,
      halted: true,
      outputs: [],
    });
  });

  it('handles tgl mutations, out-of-bounds tgl, and toggled no-ops without mutating input', () => {
    const officialTgl = parseAssembunnyProgram([
      'cpy 2 a',
      'tgl a',
      'tgl a',
      'tgl a',
      'cpy 1 a',
      'dec a',
      'dec a',
    ].join('\n'));
    expect(runAssembunny(officialTgl, makeOptions({}))).toEqual({
      registers: { a: 3, b: 0, c: 0, d: 0 },
      steps: 5,
      halted: true,
      outputs: [],
    });
    expect(runAssembunny(officialTgl, makeOptions({})).registers.a).toBe(3);

    const toggledInvalid = parseAssembunnyProgram([
      'tgl 99',
      'tgl -99',
      'tgl 1',
      'jnz 9 5',
      'tgl 1',
      'out 7',
      'tgl 2',
      'tgl 1',
      'out 8',
      'out a',
      'out 1',
    ].join('\n'));
    const emitted: Array<{ val: number; ip: number; a: number }> = [];
    const stopped = runAssembunny(
      toggledInvalid,
      makeOptions({
        onOutput: (val, regs, ip) => {
          emitted.push({ val, ip, a: regs.a });
          return val === 0;
        },
      }),
    );
    expect(emitted).toEqual([
      { val: 0, ip: 9, a: 0 },
      { val: 1, ip: 10, a: 0 },
    ]);
    expect(stopped.halted).toBe(false);
    expect(stopped.outputs).toEqual([0, 1]);

    const allOut = runAssembunny(parseAssembunnyProgram('out 1\nout 2'), makeOptions({}));
    expect(allOut).toEqual({
      registers: ZERO_REGS,
      steps: 2,
      halted: true,
      outputs: [1, 2],
    });
  });

  it('throws RangeError when step count exceeds maxSteps', () => {
    const infinite = parseAssembunnyProgram('inc a\njnz a -1');
    expect(() => runAssembunny(infinite, makeOptions({ maxSteps: 5 }))).toThrow(
      new RangeError('Assembunny execution exceeded maxSteps'),
    );
    expect(() => runAssembunny(infinite, makeOptions({ maxSteps: 0 }))).toThrow(RangeError);
  });

  it('handles empty instruction arrays cleanly in run and trace', () => {
    expect(runAssembunny([], makeOptions({}))).toEqual({
      registers: ZERO_REGS,
      steps: 0,
      halted: true,
      outputs: [],
    });
    expect(traceAssembunny([], makeOptions({}), 10)).toEqual([
      {
        step: 0,
        executedCycles: 0,
        ip: 0,
        instructionText: 'HALT',
        accelerated: null,
        registers: ZERO_REGS,
        halted: true,
      },
    ]);
  });

  it('matches enablePeephole true vs false on add-loop and mul-acc programs', () => {
    const addProg = parseAssembunnyProgram('cpy 8 b\ninc a\ndec b\njnz b -2');
    const fastAdd = runAssembunny(addProg, makeOptions({ enablePeephole: true }));
    const slowAdd = runAssembunny(addProg, makeOptions({ enablePeephole: false }));
    expect(fastAdd.registers).toEqual(slowAdd.registers);
    expect(fastAdd.steps).toBeLessThan(slowAdd.steps);

    const mulProg = parseAssembunnyProgram([
      'cpy 7 b',
      'cpy 9 d',
      'cpy b c',
      'inc a',
      'dec c',
      'jnz c -2',
      'dec d',
      'jnz d -5',
      'out a',
    ].join('\n'));
    const fastMul = runAssembunny(mulProg, makeOptions({ enablePeephole: true }));
    const slowMul = runAssembunny(mulProg, makeOptions({ enablePeephole: false }));
    expect(fastMul.registers).toEqual(slowMul.registers);
    expect(fastMul.outputs).toEqual([63]);
    expect(slowMul.outputs).toEqual([63]);
    expect(fastMul.steps).toBeLessThan(slowMul.steps);
  });

  it('traces execution with acceleration labels and bounds frames via maxTraceFrames', () => {
    const mulProg = parseAssembunnyProgram([
      'cpy 4 b',
      'cpy 5 d',
      'cpy b c',
      'inc a',
      'dec c',
      'jnz c -2',
      'dec d',
      'jnz d -5',
    ].join('\n'));

    const fullTrace = traceAssembunny(mulProg, makeOptions({ enablePeephole: true }), 50);
    expect(fullTrace[0]!.step).toBe(0);
    expect(fullTrace[0]!.halted).toBe(false);
    expect(fullTrace.some((f) => f.accelerated === 'mul-acc')).toBe(true);
    expect(fullTrace[fullTrace.length - 1]!.halted).toBe(true);
    expect(fullTrace[fullTrace.length - 1]!.registers.a).toBe(20);
    expect(fullTrace[fullTrace.length - 1]!.executedCycles).toBe(2 + 5 * (3 * 4 + 3));

    const sampled = traceAssembunny(mulProg, makeOptions({ enablePeephole: false }), 10);
    expect(sampled).toHaveLength(10);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[9]!.halted).toBe(true);
    expect(sampled[9]!.registers.a).toBe(20);
  });
});
