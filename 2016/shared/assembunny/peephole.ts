import { REGISTER_INDEX, type AssembunnyInstruction, type Operand, type RegisterName } from './types';

export interface PeepholeHit {
  readonly nextIp: number;
  readonly cycles: number;
  readonly label: string;
}

interface AddLoopPattern {
  readonly rDst: RegisterName;
  readonly rSrc: RegisterName;
}

function isJnzRegOffset(inst: AssembunnyInstruction, reg: RegisterName, offset: number): boolean {
  return (
    inst.op === 'jnz' &&
    inst.arg1.kind === 'reg' &&
    inst.arg1.reg === reg &&
    inst.arg2 !== null &&
    inst.arg2.kind === 'lit' &&
    inst.arg2.value === offset
  );
}

function matchAddLoop(program: readonly AssembunnyInstruction[], ip: number): AddLoopPattern | null {
  if (ip + 2 >= program.length) return null;
  const i0 = program[ip]!;
  const i1 = program[ip + 1]!;
  const i2 = program[ip + 2]!;
  let incInst: AssembunnyInstruction;
  let decInst: AssembunnyInstruction;
  if (i0.op === 'inc' && i1.op === 'dec') {
    incInst = i0;
    decInst = i1;
  } else if (i0.op === 'dec' && i1.op === 'inc') {
    decInst = i0;
    incInst = i1;
  } else {
    return null;
  }
  if (incInst.arg1.kind !== 'reg' || decInst.arg1.kind !== 'reg') return null;
  const rDst = incInst.arg1.reg;
  const rSrc = decInst.arg1.reg;
  if (rDst === rSrc || !isJnzRegOffset(i2, rSrc, -2)) return null;
  return { rDst, rSrc };
}

function resolveMulFactor(
  arg1: Operand,
  rDst: RegisterName,
  rTmp: RegisterName,
  rOuter: RegisterName,
  regs: Int32Array | number[],
): number | null {
  if (arg1.kind === 'lit') {
    return arg1.value >= 0 ? arg1.value : null;
  }
  const reg = arg1.reg;
  if (reg === rDst || reg === rTmp || reg === rOuter) return null;
  const value = regs[REGISTER_INDEX[reg]]!;
  return value >= 0 ? value : null;
}

function tryMulAcc(
  program: readonly AssembunnyInstruction[],
  ip: number,
  regs: Int32Array | number[],
): PeepholeHit | null {
  if (ip + 5 >= program.length) return null;
  const i0 = program[ip]!;
  if (i0.op !== 'cpy' || i0.arg2 === null || i0.arg2.kind !== 'reg') return null;
  const rTmp = i0.arg2.reg;
  const inner = matchAddLoop(program, ip + 1);
  if (inner === null || inner.rSrc !== rTmp) return null;
  const i4 = program[ip + 4]!;
  if (i4.op !== 'dec' || i4.arg1.kind !== 'reg') return null;
  const rOuter = i4.arg1.reg;
  if (rOuter === inner.rDst || rOuter === rTmp || !isJnzRegOffset(program[ip + 5]!, rOuter, -5)) {
    return null;
  }
  const factor = resolveMulFactor(i0.arg1, inner.rDst, rTmp, rOuter, regs);
  const outerVal = regs[REGISTER_INDEX[rOuter]]!;
  if (factor === null || outerVal <= 0) return null;
  regs[REGISTER_INDEX[inner.rDst]]! += factor * outerVal;
  regs[REGISTER_INDEX[rTmp]] = 0;
  regs[REGISTER_INDEX[rOuter]] = 0;
  return Object.freeze({ nextIp: ip + 6, cycles: outerVal * (3 * factor + 3), label: 'mul-acc' });
}

function tryAddLoop(
  program: readonly AssembunnyInstruction[],
  ip: number,
  regs: Int32Array | number[],
): PeepholeHit | null {
  const loop = matchAddLoop(program, ip);
  if (loop === null) return null;
  const srcIdx = REGISTER_INDEX[loop.rSrc];
  const srcVal = regs[srcIdx]!;
  if (srcVal <= 0) return null;
  regs[REGISTER_INDEX[loop.rDst]]! += srcVal;
  regs[srcIdx] = 0;
  return Object.freeze({ nextIp: ip + 3, cycles: 3 * srcVal, label: 'add-loop' });
}

/** Attempts to fold a 6-instruction mul-acc or 3-instruction add-loop at `ip`. */
export function tryPeepholeStep(
  program: readonly AssembunnyInstruction[],
  ip: number,
  regs: Int32Array | number[],
): PeepholeHit | null {
  return tryMulAcc(program, ip, regs) ?? tryAddLoop(program, ip, regs);
}
