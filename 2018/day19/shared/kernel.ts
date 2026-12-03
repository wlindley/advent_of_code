import { IpProgram, SymbolicInstruction } from '../../shared/wristDevice';
import { DivisorKernel, REGISTER_COUNT } from './types';

function hasPair(a: number, b: number, x: number, y: number): boolean {
  return (a === x && b === y) || (a === y && b === x);
}

function otherPairOperand(a: number, b: number, known: number): number | null {
  if (a === known) return b;
  if (b === known) return a;
  return null;
}

function isAddiOne(inst: SymbolicInstruction, reg: number): boolean {
  return inst.op === 'addi' && inst.a === reg && inst.b === 1 && inst.c === reg;
}

function isIpSkip(inst: SymbolicInstruction, tmpReg: number, ipReg: number): boolean {
  return inst.op === 'addr' && inst.c === ipReg && hasPair(inst.a, inst.b, tmpReg, ipReg);
}

function isGtrr(inst: SymbolicInstruction, reg: number, targetReg: number, tmpReg: number): boolean {
  return inst.op === 'gtrr' && inst.a === reg && inst.b === targetReg && inst.c === tmpReg;
}

function isSetiIp(inst: SymbolicInstruction, value: number, ipReg: number): boolean {
  return inst.op === 'seti' && inst.a === value && inst.c === ipReg;
}

function areSixDistinctRegisters(regs: readonly number[]): boolean {
  for (const reg of regs) {
    if (reg < 0 || reg >= REGISTER_COUNT) return false;
  }
  return new Set(regs).size === REGISTER_COUNT;
}

function matchKernelHead(insts: readonly SymbolicInstruction[], ipReg: number): DivisorKernel | null {
  const i1 = insts[1]!;
  const i2 = insts[2]!;
  const i3 = insts[3]!;
  const i4 = insts[4]!;
  const i7 = insts[7]!;
  if (i1.op !== 'seti' || i1.a !== 1 || i2.op !== 'seti' || i2.a !== 1) return null;
  const outerReg = i1.c;
  const innerReg = i2.c;
  if (i3.op !== 'mulr' || !hasPair(i3.a, i3.b, outerReg, innerReg)) return null;
  const tmpReg = i3.c;
  if (i4.op !== 'eqrr' || i4.c !== tmpReg) return null;
  const targetReg = otherPairOperand(i4.a, i4.b, tmpReg);
  if (targetReg === null) return null;
  if (!isIpSkip(insts[5]!, tmpReg, ipReg) || !isAddiOne(insts[6]!, ipReg)) return null;
  const accReg = i7.c;
  if (i7.op !== 'addr' || !hasPair(i7.a, i7.b, outerReg, accReg)) return null;
  return new DivisorKernel(accReg, outerReg, innerReg, tmpReg, targetReg);
}

function matchKernelTail(insts: readonly SymbolicInstruction[], ipReg: number, k: DivisorKernel): boolean {
  return (
    isAddiOne(insts[8]!, k.innerReg) &&
    isGtrr(insts[9]!, k.innerReg, k.targetReg, k.tmpReg) &&
    isIpSkip(insts[10]!, k.tmpReg, ipReg) &&
    isSetiIp(insts[11]!, 2, ipReg) &&
    isAddiOne(insts[12]!, k.outerReg) &&
    isGtrr(insts[13]!, k.outerReg, k.targetReg, k.tmpReg) &&
    isIpSkip(insts[14]!, k.tmpReg, ipReg) &&
    isSetiIp(insts[15]!, 1, ipReg)
  );
}

/**
 * Structurally detects the standard AoC 2018 Day 19 O(N^2) divisor-sum loop at instructions `1..15`.
 * Returns a frozen `DivisorKernel` descriptor if matched across 6 distinct registers, or `null` otherwise.
 */
export function detectDivisorKernel(program: IpProgram): DivisorKernel | null {
  if (program.registerCount !== REGISTER_COUNT || program.length < 17) return null;
  const kernel = matchKernelHead(program.instructions, program.ipRegister);
  if (kernel === null) return null;
  const regs = [
    kernel.accReg,
    kernel.outerReg,
    kernel.innerReg,
    kernel.tmpReg,
    kernel.targetReg,
    program.ipRegister,
  ];
  if (!areSixDistinctRegisters(regs)) return null;
  return matchKernelTail(program.instructions, program.ipRegister, kernel) ? kernel : null;
}

/** Computes all positive integer divisors of `n >= 1` in sorted ascending order in O(sqrt(n)) time. */
export function collectDivisors(n: number): readonly number[] {
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError(`Divisor target must be a positive integer, got ${n}`);
  }
  const small: number[] = [];
  const large: number[] = [];
  for (let d = 1; d * d <= n; d += 1) {
    if (n % d !== 0) continue;
    small.push(d);
    const pair = n / d;
    if (pair !== d) large.push(pair);
  }
  for (let i = large.length - 1; i >= 0; i -= 1) {
    small.push(large[i]!);
  }
  return Object.freeze(small);
}

/** Returns the exact sum of all positive divisors of integer `n >= 1` in O(sqrt(n)) time. */
export function sumOfDivisors(n: number): number {
  let total = 0;
  for (const divisor of collectDivisors(n)) {
    total += divisor;
  }
  return total;
}
