import { IpProgram, SymbolicInstruction } from '../../shared/wristDevice';
import { DivLoopKernel, HaltCheckSite, REGISTER_COUNT } from './types';

function matchHaltCheckSite(inst: SymbolicInstruction, ip: number): HaltCheckSite | null {
  if (inst.op !== 'eqrr') return null;
  if (inst.a === 0 && inst.b !== 0) return new HaltCheckSite(ip, inst.b, inst.c);
  if (inst.b === 0 && inst.a !== 0) return new HaltCheckSite(ip, inst.a, inst.c);
  return null;
}

/** Scans for the unique `eqrr` instruction comparing register 0 with another register. */
export function detectHaltCheckSite(program: IpProgram): HaltCheckSite {
  const matches: HaltCheckSite[] = [];
  for (let ip = 0; ip < program.length; ip += 1) {
    const hit = matchHaltCheckSite(program.instructions[ip]!, ip);
    if (hit !== null) matches.push(hit);
  }
  if (matches.length !== 1) {
    throw new RangeError(`Expected exactly 1 eqrr halt comparison against r0, found ${matches.length}`);
  }
  return matches[0]!;
}

interface DivLoopHead {
  readonly q: number;
  readonly tmp: number;
  readonly dividend: number;
  readonly divisor: number;
}

function matchDivLoopHead(insts: readonly SymbolicInstruction[], k: number): DivLoopHead | null {
  const i0 = insts[k]!;
  const i1 = insts[k + 1]!;
  const i2 = insts[k + 2]!;
  const i3 = insts[k + 3]!;
  if (i0.op !== 'seti' || i0.a !== 0) return null;
  const q = i0.c;
  if (i1.op !== 'addi' || i1.a !== q || i1.b !== 1) return null;
  const tmp = i1.c;
  if (i2.op !== 'muli' || i2.a !== tmp || i2.c !== tmp || i2.b < 2) return null;
  if (i3.op !== 'gtrr' || i3.a !== tmp || i3.c !== tmp) return null;
  return { q, tmp, dividend: i3.b, divisor: i2.b };
}

function matchDivLoopBranch(
  insts: readonly SymbolicInstruction[],
  k: number,
  q: number,
  tmp: number,
  ipReg: number,
): boolean {
  const i4 = insts[k + 4]!;
  const i5 = insts[k + 5]!;
  const i6 = insts[k + 6]!;
  const i7 = insts[k + 7]!;
  const i8 = insts[k + 8]!;
  const isCondJump =
    i4.op === 'addr' &&
    i4.c === ipReg &&
    ((i4.a === tmp && i4.b === ipReg) || (i4.a === ipReg && i4.b === tmp));
  if (!isCondJump) return false;
  if (i5.op !== 'addi' || i5.a !== ipReg || i5.b !== 1 || i5.c !== ipReg) return false;
  if (i6.op !== 'seti' || i6.a !== k + 8 || i6.c !== ipReg) return false;
  if (i7.op !== 'addi' || i7.a !== q || i7.b !== 1 || i7.c !== q) return false;
  return i8.op === 'seti' && i8.a === k && i8.c === ipReg;
}

function matchDivLoopAt(program: IpProgram, k: number): DivLoopKernel | null {
  const head = matchDivLoopHead(program.instructions, k);
  if (head === null) return null;
  const ipReg = program.ipRegister;
  if (!matchDivLoopBranch(program.instructions, k, head.q, head.tmp, ipReg)) return null;
  if (new Set([head.q, head.tmp, head.dividend, ipReg]).size !== 4) return null;
  return new DivLoopKernel(k, k + 9, head.q, head.dividend, head.tmp, head.divisor);
}

/** Structurally detects the 9-instruction floor-division inner loop if present. */
export function detectDivLoopKernel(program: IpProgram): DivLoopKernel | null {
  if (program.registerCount !== REGISTER_COUNT || program.length < 9) return null;
  for (let k = 0; k + 8 < program.length; k += 1) {
    const kernel = matchDivLoopAt(program, k);
    if (kernel !== null) return kernel;
  }
  return null;
}
