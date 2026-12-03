import { FifoQueue } from './queue';
import {
  QUEUE_PREVIEW_LIMIT,
  type BinaryArithOp,
  type DuetInstruction,
  type Operand,
  type RegisterName,
  type VmSnapshot,
  type VmStatus,
} from './types';

export interface DuetIoHandler {
  onSnd(value: bigint): string;
  onRcv(
    target: Operand,
    evalOp: (op: Operand) => bigint,
    writeReg: (reg: RegisterName, val: bigint) => void,
  ): { readonly outcome: 'continue' | 'wait' | 'recovered'; readonly label: string };
}

export const ARITH_OPS: Record<BinaryArithOp, (lhs: bigint, rhs: bigint) => bigint> = {
  set: (_lhs, rhs) => rhs,
  add: (lhs, rhs) => lhs + rhs,
  mul: (lhs, rhs) => lhs * rhs,
  mod: (lhs, rhs) => {
    if (rhs === 0n) {
      throw new RangeError('Modulo by zero');
    }
    return lhs % rhs;
  },
};

/** Encapsulated single-VM execution state for AoC 2017 Day 18 Duet assembly. */
export class DuetVm {
  readonly id: number;
  private ipValue = 0;
  private statusValue: VmStatus = 'running';
  private sendCountValue = 0;
  private lastSoundValue: bigint | null = null;
  private readonly registers = new Map<RegisterName, bigint>();
  private readonly evalBound = (op: Operand): bigint => this.evalOperand(op);
  private readonly writeBound = (reg: RegisterName, val: bigint): void => this.writeReg(reg, val);

  constructor(id: number, initialP: bigint) {
    this.id = id;
    this.registers.set('p', initialP);
  }

  get ip(): number {
    return this.ipValue;
  }

  get status(): VmStatus {
    return this.statusValue;
  }

  get isHalted(): boolean {
    return this.statusValue === 'halted';
  }

  get sendCount(): number {
    return this.sendCountValue;
  }

  get lastSound(): bigint | null {
    return this.lastSoundValue;
  }

  readReg(name: RegisterName): bigint {
    const val = this.registers.get(name);
    return val === undefined ? 0n : val;
  }

  writeReg(name: RegisterName, value: bigint): void {
    this.registers.set(name, value);
  }

  evalOperand(op: Operand): bigint {
    return op.kind === 'reg' ? this.readReg(op.name) : op.value;
  }

  setBlocked(blocked: boolean): void {
    this.statusValue = blocked ? 'waiting' : 'running';
  }

  step(instructions: readonly DuetInstruction[], io: DuetIoHandler): string {
    if (this.statusValue === 'halted' || this.statusValue === 'recovered') {
      throw new Error(`VM ${this.id} cannot step in status "${this.statusValue}"`);
    }
    const instr = instructions[this.ipValue];
    if (instr === undefined) {
      this.statusValue = 'halted';
      return 'halted';
    }
    if (instr.op === 'snd') {
      return this.stepSnd(instr.value, instructions.length, io);
    }
    if (instr.op === 'rcv') {
      return this.stepRcv(instr.target, instructions.length, io);
    }
    if (instr.op === 'jgz') {
      return this.stepJgz(instr.cond, instr.offset, instructions.length);
    }
    return this.stepArith(instr.op, instr.reg, instr.rhs, instructions.length);
  }

  snapshot(registerNames: readonly RegisterName[], inbox: FifoQueue<bigint>): VmSnapshot {
    const regs: Record<string, bigint> = {};
    for (const name of registerNames) {
      regs[name] = this.readReg(name);
    }
    return Object.freeze({
      id: this.id,
      ip: this.ipValue,
      status: this.statusValue,
      registers: Object.freeze(regs),
      sendCount: this.sendCountValue,
      lastSound: this.lastSoundValue,
      inboxLength: inbox.length,
      inboxPreview: inbox.peekPreview(QUEUE_PREVIEW_LIMIT),
    });
  }

  private advanceIp(delta: number, programLength: number): void {
    this.ipValue += delta;
    if (this.ipValue < 0 || this.ipValue >= programLength) {
      this.statusValue = 'halted';
    }
  }

  private stepSnd(valueOp: Operand, programLength: number, io: DuetIoHandler): string {
    const val = this.evalOperand(valueOp);
    this.lastSoundValue = val;
    this.sendCountValue += 1;
    this.statusValue = 'running';
    this.advanceIp(1, programLength);
    return io.onSnd(val);
  }

  private stepRcv(target: Operand, programLength: number, io: DuetIoHandler): string {
    const res = io.onRcv(target, this.evalBound, this.writeBound);
    if (res.outcome === 'wait') {
      this.statusValue = 'waiting';
      return res.label;
    }
    if (res.outcome === 'recovered') {
      this.statusValue = 'recovered';
      return res.label;
    }
    this.statusValue = 'running';
    this.advanceIp(1, programLength);
    return res.label;
  }

  private stepJgz(condOp: Operand, offsetOp: Operand, programLength: number): string {
    const cond = this.evalOperand(condOp);
    const offset = cond > 0n ? this.evalOperand(offsetOp) : 1n;
    this.statusValue = 'running';
    this.advanceIp(Number(offset), programLength);
    if (cond <= 0n) {
      return 'jgz skip';
    }
    return offset >= 0n ? `jgz +${offset}` : `jgz ${offset}`;
  }

  private stepArith(
    op: BinaryArithOp,
    reg: RegisterName,
    rhsOp: Operand,
    programLength: number,
  ): string {
    const next = ARITH_OPS[op](this.readReg(reg), this.evalOperand(rhsOp));
    this.registers.set(reg, next);
    this.statusValue = 'running';
    this.advanceIp(1, programLength);
    return `${op} ${reg} = ${next}`;
  }
}
