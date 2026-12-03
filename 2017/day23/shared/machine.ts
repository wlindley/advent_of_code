import { findSmallestFactor } from './accelerator';
import {
  REGISTER_NAMES,
  type ArithOp,
  type CompositeLoopPattern,
  type CoprocessorProgram,
  type FactorCheckRecord,
  type Operand,
  type RegisterName,
} from './types';

export interface StepOutcome {
  readonly executedIp: number;
  readonly eventLabel: string;
  readonly factorCheck: FactorCheckRecord | null;
}

const REG_INDEX: Readonly<Record<RegisterName, number>> = {
  a: 0,
  b: 1,
  c: 2,
  d: 3,
  e: 4,
  f: 5,
  g: 6,
  h: 7,
};

/** Total arithmetic dispatch table for `set`, `sub`, and `mul`. */
export const ARITH_EVAL: Record<ArithOp, (lhs: bigint, rhs: bigint) => bigint> = {
  set: (_lhs, rhs) => rhs,
  sub: (lhs, rhs) => lhs - rhs,
  mul: (lhs, rhs) => lhs * rhs,
};

/** Exact BigInt Coprocessor VM with optional O(sqrt(b)) composite-loop acceleration. */
export class CoprocessorVm {
  private readonly program: CoprocessorProgram;
  private readonly accelerate: boolean;
  private readonly registers: bigint[];
  private ip = 0;
  private mulCount = 0n;

  constructor(program: CoprocessorProgram, initialA: bigint, accelerate: boolean) {
    this.program = program;
    this.accelerate = accelerate;
    this.registers = [initialA, 0n, 0n, 0n, 0n, 0n, 0n, 0n];
  }

  get isHalted(): boolean {
    return this.ip < 0 || this.ip >= this.program.instructions.length;
  }

  get currentIp(): number {
    return this.ip;
  }

  get totalMuls(): bigint {
    return this.mulCount;
  }

  register(name: RegisterName): bigint {
    return this.registers[REG_INDEX[name]]!;
  }

  snapshotRegisters(): Readonly<Record<RegisterName, bigint>> {
    const snap = {} as Record<RegisterName, bigint>;
    for (const name of REGISTER_NAMES) {
      snap[name] = this.registers[REG_INDEX[name]]!;
    }
    return Object.freeze(snap);
  }

  step(): StepOutcome {
    if (this.isHalted) {
      throw new Error(`Cannot step halted CoprocessorVm at ip=${this.ip}`);
    }
    const loop = this.program.compositeLoop;
    if (this.accelerate && loop !== null && this.ip === loop.startIp && this.register(loop.targetReg) >= 3n) {
      return this.stepAccelerated(loop);
    }
    return this.stepInstruction();
  }

  private setRegister(name: RegisterName, value: bigint): void {
    this.registers[REG_INDEX[name]] = value;
  }

  private evalOperand(operand: Operand): bigint {
    return operand.kind === 'reg' ? this.register(operand.name) : operand.value;
  }

  private stepAccelerated(loop: CompositeLoopPattern): StepOutcome {
    const candidate = this.register(loop.targetReg);
    const smallestFactor = findSmallestFactor(candidate);
    this.setRegister(loop.flagReg, smallestFactor === null ? 1n : 0n);
    this.setRegister(loop.outerReg, candidate);
    this.setRegister(loop.innerReg, candidate);
    this.setRegister(loop.scratchReg, 0n);
    this.mulCount += (candidate - 2n) * (candidate - 2n);
    this.ip = loop.exitIp;
    const eventLabel =
      smallestFactor === null ? `prime ${candidate}` : `composite ${candidate} (${smallestFactor}x)`;
    return { executedIp: loop.startIp, eventLabel, factorCheck: { candidate, smallestFactor } };
  }

  private stepInstruction(): StepOutcome {
    const executedIp = this.ip;
    const instr = this.program.instructions[executedIp]!;
    if (instr.op === 'jnz') {
      const condVal = this.evalOperand(instr.cond);
      if (condVal !== 0n) {
        this.ip += Number(this.evalOperand(instr.offset));
        return { executedIp, eventLabel: `jnz -> ${this.ip}`, factorCheck: null };
      }
      this.ip += 1;
      return { executedIp, eventLabel: 'jnz skip', factorCheck: null };
    }
    const nextVal = ARITH_EVAL[instr.op](this.register(instr.reg), this.evalOperand(instr.rhs));
    this.setRegister(instr.reg, nextVal);
    if (instr.op === 'mul') this.mulCount += 1n;
    this.ip += 1;
    return { executedIp, eventLabel: `${instr.op} ${instr.reg}`, factorCheck: null };
  }
}

/** Steps `vm` until halted, throwing `RangeError` if execution exceeds `maxSteps`. */
export function runToHalt(vm: CoprocessorVm, maxSteps: number): number {
  let steps = 0;
  while (!vm.isHalted) {
    steps += 1;
    if (steps > maxSteps) {
      throw new RangeError(`CoprocessorVm exceeded maxSteps=${maxSteps}`);
    }
    vm.step();
  }
  return steps;
}
