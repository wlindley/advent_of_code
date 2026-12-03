import { describe, expect, it } from 'vitest';
import { IpProgram, SymbolicInstruction, parseIpProgram } from '../../shared/wristDevice';
import { REGISTER_COUNT, collectDivisors, detectDivisorKernel, sumOfDivisors } from './index';

function buildKernelText(ipReg: number, acc: number, outer: number, inner: number, tmp: number, target: number): string {
  return [
    `#ip ${ipReg}`,
    `addi ${ipReg} 16 ${ipReg}`,
    `seti 1 0 ${outer}`,
    `seti 1 0 ${inner}`,
    `mulr ${outer} ${inner} ${tmp}`,
    `eqrr ${tmp} ${target} ${tmp}`,
    `addr ${tmp} ${ipReg} ${ipReg}`,
    `addi ${ipReg} 1 ${ipReg}`,
    `addr ${outer} ${acc} ${acc}`,
    `addi ${inner} 1 ${inner}`,
    `gtrr ${inner} ${target} ${tmp}`,
    `addr ${ipReg} ${tmp} ${ipReg}`,
    `seti 2 0 ${ipReg}`,
    `addi ${outer} 1 ${outer}`,
    `gtrr ${outer} ${target} ${tmp}`,
    `addr ${tmp} ${ipReg} ${ipReg}`,
    `seti 1 0 ${ipReg}`,
    `mulr ${ipReg} ${ipReg} ${ipReg}`,
  ].join('\n');
}

describe('2018 Day 19 divisor kernel detection & math', () => {
  it('collects and sums divisors in O(sqrt(n)) across squares, primes, and 1', () => {
    expect(collectDivisors(1)).toEqual([1]);
    expect(sumOfDivisors(1)).toBe(1);
    expect(collectDivisors(12)).toEqual([1, 2, 3, 4, 6, 12]);
    expect(sumOfDivisors(12)).toBe(28);
    expect(collectDivisors(36)).toEqual([1, 2, 3, 4, 6, 9, 12, 18, 36]);
    expect(sumOfDivisors(36)).toBe(91);
    expect(() => collectDivisors(0)).toThrow(RangeError);
    expect(() => collectDivisors(2.5)).toThrow(RangeError);
    expect(() => sumOfDivisors(-1)).toThrow(RangeError);
  });

  it('rejects wrong register count, short programs, and every broken kernel instruction', () => {
    const fourReg = parseIpProgram('#ip 0\nseti 1 0 1', 4);
    expect(detectDivisorKernel(fourReg)).toBeNull();
    const shortProg = parseIpProgram('#ip 0\nseti 1 0 1\nseti 2 0 2', REGISTER_COUNT);
    expect(detectDivisorKernel(shortProg)).toBeNull();

    const base = parseIpProgram(buildKernelText(3, 0, 1, 2, 4, 5), REGISTER_COUNT);
    expect(detectDivisorKernel(base)).not.toBeNull();

    const mutators: ReadonlyArray<readonly [number, SymbolicInstruction]> = [
      [1, new SymbolicInstruction('seti', 2, 0, 1)],
      [1, new SymbolicInstruction('addi', 1, 0, 1)],
      [2, new SymbolicInstruction('seti', 2, 0, 2)],
      [3, new SymbolicInstruction('addr', 1, 2, 4)],
      [3, new SymbolicInstruction('mulr', 1, 5, 4)],
      [4, new SymbolicInstruction('eqri', 4, 5, 4)],
      [4, new SymbolicInstruction('eqrr', 4, 5, 2)],
      [4, new SymbolicInstruction('eqrr', 1, 5, 4)],
      [5, new SymbolicInstruction('addi', 4, 3, 3)],
      [5, new SymbolicInstruction('addr', 4, 1, 3)],
      [6, new SymbolicInstruction('addi', 3, 2, 3)],
      [7, new SymbolicInstruction('muli', 1, 0, 0)],
      [7, new SymbolicInstruction('addr', 2, 0, 0)],
      [8, new SymbolicInstruction('addi', 2, 2, 2)],
      [9, new SymbolicInstruction('gtrr', 1, 5, 4)],
      [10, new SymbolicInstruction('addr', 3, 1, 3)],
      [11, new SymbolicInstruction('seti', 3, 0, 3)],
      [12, new SymbolicInstruction('addi', 1, 2, 1)],
      [13, new SymbolicInstruction('gtrr', 2, 5, 4)],
      [14, new SymbolicInstruction('addr', 4, 1, 3)],
      [15, new SymbolicInstruction('seti', 2, 0, 3)],
      [4, new SymbolicInstruction('eqrr', 4, 3, 4)], // targetReg collides with ipReg (3)
    ];
    for (const [idx, replacement] of mutators) {
      const insts = base.instructions.slice();
      insts[idx] = replacement;
      const mutated = new IpProgram(base.ipRegister, insts, REGISTER_COUNT);
      expect(detectDivisorKernel(mutated)).toBeNull();
    }

    const negReg = base.instructions.slice();
    negReg[1] = new SymbolicInstruction('seti', 1, 0, -1);
    negReg[3] = new SymbolicInstruction('mulr', -1, 2, 4);
    negReg[7] = new SymbolicInstruction('addr', -1, 0, 0);
    expect(detectDivisorKernel(new IpProgram(base.ipRegister, negReg, REGISTER_COUNT))).toBeNull();

    const oobReg = base.instructions.slice();
    oobReg[2] = new SymbolicInstruction('seti', 1, 0, 9);
    oobReg[3] = new SymbolicInstruction('mulr', 1, 9, 4);
    expect(detectDivisorKernel(new IpProgram(base.ipRegister, oobReg, REGISTER_COUNT))).toBeNull();
  });
});
