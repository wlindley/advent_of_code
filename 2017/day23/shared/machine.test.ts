import { describe, expect, it } from 'vitest';
import { ARITH_EVAL, CoprocessorVm, runToHalt } from './machine';
import { parseCoprocessorProgram } from './parser';
import { REGISTER_NAMES } from './types';

const EXAMPLE_32 = [
  'set b 6', 'set c b', 'jnz a 2', 'jnz 1 5',
  'mul b 2', 'sub b -1', 'set c b', 'sub c -12',
  'set f 1', 'set d 2', 'set e 2', 'set g d',
  'mul g e', 'sub g b', 'jnz g 2', 'set f 0',
  'sub e -1', 'set g e', 'sub g b', 'jnz g -8',
  'sub d -1', 'set g d', 'sub g b', 'jnz g -13',
  'jnz f 2', 'sub h -1', 'set g b', 'sub g c',
  'jnz g 2', 'jnz 1 3', 'sub b -2', 'jnz 1 -23',
].join('\n');

function buildPermutedLoop(targetVal: number): string {
  return [
    `set e ${targetVal}`,
    'set h 1', 'set a 2', 'set c 2', 'set f a',
    'mul f c', 'sub f e', 'jnz f 2', 'set h 0',
    'sub c -1', 'set f c', 'sub f e', 'jnz f -8',
    'sub a -1', 'set f a', 'sub f e', 'jnz f -13',
  ].join('\n');
}

describe('2017 Day 23 CoprocessorVm & accelerator equivalence', () => {
  it('evaluates arithmetic operations and basic VM stepping/halting', () => {
    expect(ARITH_EVAL.set(10n, 3n)).toBe(3n);
    expect(ARITH_EVAL.sub(10n, 3n)).toBe(7n);
    expect(ARITH_EVAL.mul(10n, 3n)).toBe(30n);

    const prog = parseCoprocessorProgram('set b 2\nsub b 2\njnz b 2\njnz 1 -10');
    const vm = new CoprocessorVm(prog, 5n, false);
    expect(vm.register('a')).toBe(5n);
    expect(vm.currentIp).toBe(0);
    expect(vm.isHalted).toBe(false);

    expect(vm.step().eventLabel).toBe('set b');
    expect(vm.step().eventLabel).toBe('sub b');
    expect(vm.step().eventLabel).toBe('jnz skip');
    expect(vm.step().eventLabel).toBe('jnz -> -7');
    expect(vm.isHalted).toBe(true);
    expect(() => vm.step()).toThrow();
  });

  it('matches raw VM bit-for-bit across the 32-line example in debug and release modes', () => {
    const program = parseCoprocessorProgram(EXAMPLE_32);
    for (const initialA of [0n, 1n]) {
      const rawVm = new CoprocessorVm(program, initialA, false);
      const fastVm = new CoprocessorVm(program, initialA, true);
      runToHalt(rawVm, 500_000);
      runToHalt(fastVm, 500_000);

      expect(fastVm.isHalted).toBe(rawVm.isHalted);
      expect(fastVm.totalMuls).toBe(rawVm.totalMuls);
      expect(fastVm.snapshotRegisters()).toEqual(rawVm.snapshotRegisters());
    }
  });

  it('matches raw VM bit-for-bit on permuted-register composite loops for b in {3,4,5,9,15}', () => {
    for (const val of [3, 4, 5, 9, 15]) {
      const program = parseCoprocessorProgram(buildPermutedLoop(val));
      const rawVm = new CoprocessorVm(program, 0n, false);
      const fastVm = new CoprocessorVm(program, 0n, true);
      runToHalt(rawVm, 200_000);
      runToHalt(fastVm, 200_000);

      expect(fastVm.totalMuls).toBe(rawVm.totalMuls);
      for (const name of REGISTER_NAMES) {
        expect(fastVm.register(name)).toBe(rawVm.register(name));
      }
    }
  });

  it('falls through to raw VM when targetReg <= 2n and throws RangeError at maxSteps', () => {
    const program = parseCoprocessorProgram(buildPermutedLoop(2));
    const vm = new CoprocessorVm(program, 0n, true);
    expect(() => runToHalt(vm, 100)).toThrow(RangeError);
  });
});
