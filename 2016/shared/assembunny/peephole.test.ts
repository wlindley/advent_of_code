import { describe, expect, it } from 'vitest';
import { parseAssembunnyProgram } from './parser';
import { tryPeepholeStep } from './peephole';
import type { AssembunnyInstruction } from './types';

describe('tryPeepholeStep', () => {
  it('accelerates both orders of 3-instruction add-transfer loops', () => {
    const p1 = parseAssembunnyProgram('inc a\ndec b\njnz b -2');
    const regs1 = new Int32Array([10, 7, 0, 0]);
    expect(tryPeepholeStep(p1, 0, regs1)).toEqual({ nextIp: 3, cycles: 21, label: 'add-loop' });
    expect(Array.from(regs1)).toEqual([17, 0, 0, 0]);

    const p2 = parseAssembunnyProgram('dec c\ninc d\njnz c -2');
    const regs2 = [0, 0, 5, 4];
    expect(tryPeepholeStep(p2, 0, regs2)).toEqual({ nextIp: 3, cycles: 15, label: 'add-loop' });
    expect(regs2).toEqual([0, 0, 0, 9]);
  });

  it('accelerates 6-instruction multiply-accumulate with register or literal factor', () => {
    const progReg = parseAssembunnyProgram([
      'cpy b c',
      'inc a',
      'dec c',
      'jnz c -2',
      'dec d',
      'jnz d -5',
    ].join('\n'));
    const regs1 = [2, 6, 99, 4];
    expect(tryPeepholeStep(progReg, 0, regs1)).toEqual({
      nextIp: 6,
      cycles: 4 * (3 * 6 + 3),
      label: 'mul-acc',
    });
    expect(regs1).toEqual([26, 6, 0, 0]);

    const progLit = parseAssembunnyProgram([
      'cpy 5 c',
      'dec c',
      'inc a',
      'jnz c -2',
      'dec d',
      'jnz d -5',
    ].join('\n'));
    const regs2 = [1, 0, 0, 3];
    expect(tryPeepholeStep(progLit, 0, regs2)).toEqual({
      nextIp: 6,
      cycles: 3 * (3 * 5 + 3),
      label: 'mul-acc',
    });
    expect(regs2).toEqual([16, 0, 0, 0]);
  });

  it('returns null when pattern, bounds, distinctness, or sign constraints fail', () => {
    const short = parseAssembunnyProgram('inc a\ndec b');
    expect(tryPeepholeStep(short, 0, [0, 2, 0, 0])).toBeNull();

    const nonPosSrc = parseAssembunnyProgram('inc a\ndec b\njnz b -2');
    expect(tryPeepholeStep(nonPosSrc, 0, [0, 0, 0, 0])).toBeNull();

    const wrongOffset = parseAssembunnyProgram('inc a\ndec b\njnz b -3');
    expect(tryPeepholeStep(wrongOffset, 0, [0, 3, 0, 0])).toBeNull();

    const wrongJnzReg = parseAssembunnyProgram('inc a\ndec b\njnz c -2');
    expect(tryPeepholeStep(wrongJnzReg, 0, [0, 3, 3, 0])).toBeNull();

    const badInnerOp = parseAssembunnyProgram('cpy 1 a\ndec b\njnz b -2');
    expect(tryPeepholeStep(badInnerOp, 0, [0, 3, 0, 0])).toBeNull();

    const negFactorLit = parseAssembunnyProgram('cpy -2 c\ninc a\ndec c\njnz c -2\ndec d\njnz d -5');
    expect(tryPeepholeStep(negFactorLit, 0, [0, 0, 0, 3])).toBeNull();

    const negFactorReg = parseAssembunnyProgram('cpy b c\ninc a\ndec c\njnz c -2\ndec d\njnz d -5');
    expect(tryPeepholeStep(negFactorReg, 0, [0, -2, 0, 3])).toBeNull();

    // Toggled inc/dec with literal operand is not an add-loop.
    const toggledInc: readonly AssembunnyInstruction[] = [
      { op: 'inc', arg1: { kind: 'lit', value: 1 }, arg2: null },
      ...parseAssembunnyProgram('dec b\njnz b -2'),
    ];
    expect(tryPeepholeStep(toggledInc, 0, [0, 3, 0, 0])).toBeNull();

    const toggledDec: readonly AssembunnyInstruction[] = [
      ...parseAssembunnyProgram('inc a'),
      { op: 'dec', arg1: { kind: 'lit', value: 1 }, arg2: null },
      ...parseAssembunnyProgram('jnz b -2'),
    ];
    expect(tryPeepholeStep(toggledDec, 0, [0, 3, 0, 0])).toBeNull();

    const nonPosOuter = parseAssembunnyProgram('cpy 2 c\ninc a\ndec c\njnz c -2\ndec d\njnz d -5');
    expect(tryPeepholeStep(nonPosOuter, 0, [0, 0, 0, 0])).toBeNull();

    const reusedOuter = parseAssembunnyProgram('cpy b c\ninc a\ndec c\njnz c -2\ndec b\njnz b -5');
    expect(tryPeepholeStep(reusedOuter, 0, [0, 3, 0, 0])).toBeNull();

    const badOuterJnz = parseAssembunnyProgram('cpy 2 c\ninc a\ndec c\njnz c -2\ndec d\njnz d -4');
    expect(tryPeepholeStep(badOuterJnz, 0, [0, 0, 0, 3])).toBeNull();

    const sameDstOuter = parseAssembunnyProgram('cpy 2 c\ninc d\ndec c\njnz c -2\ndec d\njnz d -5');
    expect(tryPeepholeStep(sameDstOuter, 0, [0, 0, 0, 3])).toBeNull();

    const sameXDts = parseAssembunnyProgram('cpy a c\ninc a\ndec c\njnz c -2\ndec d\njnz d -5');
    expect(tryPeepholeStep(sameXDts, 0, [2, 0, 0, 3])).toBeNull();

    const badDecOuter = parseAssembunnyProgram('cpy 2 c\ninc a\ndec c\njnz c -2\ninc d\njnz d -5');
    expect(tryPeepholeStep(badDecOuter, 0, [0, 0, 0, 3])).toBeNull();

    const wrongInnerTmp = parseAssembunnyProgram('cpy 2 b\ninc a\ndec c\njnz c -2\ndec d\njnz d -5');
    expect(tryPeepholeStep(wrongInnerTmp, 0, [0, 0, 2, 3])).toBeNull();

    // Toggled cpy with literal destination is not a valid mul-acc.
    const toggledCpy: readonly AssembunnyInstruction[] = [
      { op: 'cpy', arg1: { kind: 'lit', value: 2 }, arg2: { kind: 'lit', value: 0 } },
      ...parseAssembunnyProgram('inc a\ndec c\njnz c -2\ndec d\njnz d -5'),
    ];
    expect(tryPeepholeStep(toggledCpy, 0, [0, 0, 0, 3])).toBeNull();
  });
});
