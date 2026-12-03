import { DuetVm, type DuetIoHandler } from './machine';
import { FifoQueue } from './queue';
import type {
  DualScheduleMode,
  DuetInstruction,
  DuetProgram,
  Operand,
  VmSnapshot,
} from './types';

export type SoundStepCallback = (step: number, vm: DuetVm, recovered: bigint | null, label: string) => void;
export type DualStepCallback = (
  step: number,
  vm0: DuetVm,
  vm1: DuetVm,
  q0: FifoQueue<bigint>,
  q1: FifoQueue<bigint>,
  label: string,
) => void;

function assertPositiveInt(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${value}`);
  }
}

/** Runs Part 1 sound-recovery simulation until a non-zero rcv recovers lastSound. */
export function runSoundRecovery(
  program: DuetProgram,
  maxInstructions: number,
  onStep?: SoundStepCallback,
): { readonly recovered: bigint; readonly totalSteps: number } {
  assertPositiveInt(maxInstructions, 'maxInstructions');
  const vm = new DuetVm(0, 0n);
  let lastSound: bigint | null = null;
  let recovered: bigint | null = null;
  const io: DuetIoHandler = {
    onSnd: (value) => {
      lastSound = value;
      return `snd ${value}`;
    },
    onRcv: (target, evalOp) => {
      if (evalOp(target) === 0n) return { outcome: 'continue', label: 'rcv skip (0)' };
      if (lastSound === null) throw new Error('Cannot recover frequency before any snd instruction');
      recovered = lastSound;
      return { outcome: 'recovered', label: `rcv ${recovered}` };
    },
  };
  let steps = 0;
  while (!vm.isHalted && steps < maxInstructions) {
    steps += 1;
    const label = vm.step(program.instructions, io);
    onStep?.(steps, vm, recovered, label);
    if (recovered !== null) return { recovered, totalSteps: steps };
  }
  if (vm.isHalted) throw new Error('Program halted before recovering a frequency');
  throw new Error(`Sound recovery exceeded max instruction budget (${maxInstructions})`);
}

function validateDualTargets(instructions: readonly DuetInstruction[]): void {
  for (const instr of instructions) {
    if (instr.op === 'rcv' && instr.target.kind !== 'reg') {
      throw new SyntaxError('Dual-channel mode requires rcv target to be a register');
    }
  }
}

function makeDualIo(id: number, inbox: FifoQueue<bigint>, outbox: FifoQueue<bigint>): DuetIoHandler {
  return {
    onSnd: (value) => {
      outbox.enqueue(value);
      return `P${id} snd ${value}`;
    },
    onRcv: (target, _evalOp, writeReg) => {
      const reg = (target as Extract<Operand, { kind: 'reg' }>).name;
      const value = inbox.dequeue();
      writeReg(reg, value);
      return { outcome: 'continue', label: `P${id} rcv ${reg}=${value}` };
    },
  };
}

function canStepDual(vm: DuetVm, inbox: FifoQueue<bigint>, instructions: readonly DuetInstruction[]): boolean {
  return !vm.isHalted && (instructions[vm.ip]!.op !== 'rcv' || inbox.length > 0);
}

/** Updates a non-halted VM's waiting state based on whether it sits on an empty-inbox rcv. */
export function syncDualWait(vm: DuetVm, inbox: FifoQueue<bigint>, instructions: readonly DuetInstruction[]): void {
  if (!vm.isHalted) {
    vm.setBlocked(instructions[vm.ip]!.op === 'rcv' && inbox.length === 0);
  }
}

function pickDualVm(schedule: DualScheduleMode, can0: boolean, can1: boolean, lastId: number): 0 | 1 {
  if (schedule === 'greedy-p0') return can0 ? 0 : 1;
  if (schedule === 'greedy-p1') return can1 ? 1 : 0;
  return lastId === 0 ? (can1 ? 1 : 0) : (can0 ? 0 : 1);
}

/** Runs Part 2 dual-channel Duet VMs until both halt/deadlock or budget is exceeded. */
export function runDualChannel(
  program: DuetProgram,
  maxInstructions: number,
  schedule: DualScheduleMode,
  onStep?: DualStepCallback,
): { readonly program1Sends: bigint; readonly totalSteps: number; readonly vms: readonly VmSnapshot[] } {
  assertPositiveInt(maxInstructions, 'maxInstructions');
  validateDualTargets(program.instructions);
  const vm0 = new DuetVm(0, 0n);
  const vm1 = new DuetVm(1, 1n);
  const q0 = new FifoQueue<bigint>();
  const q1 = new FifoQueue<bigint>();
  const io0 = makeDualIo(0, q0, q1);
  const io1 = makeDualIo(1, q1, q0);
  let steps = 0;
  let lastId = 1;
  syncDualWait(vm0, q0, program.instructions);
  syncDualWait(vm1, q1, program.instructions);
  for (;;) {
    const can0 = canStepDual(vm0, q0, program.instructions);
    const can1 = canStepDual(vm1, q1, program.instructions);
    if (!can0 && !can1) break;
    if (steps >= maxInstructions) throw new Error(`Dual-channel exceeded max instruction budget (${maxInstructions})`);
    lastId = pickDualVm(schedule, can0, can1, lastId);
    steps += 1;
    const label = lastId === 0 ? vm0.step(program.instructions, io0) : vm1.step(program.instructions, io1);
    syncDualWait(vm0, q0, program.instructions);
    syncDualWait(vm1, q1, program.instructions);
    onStep?.(steps, vm0, vm1, q0, q1, label);
  }
  return {
    program1Sends: BigInt(vm1.sendCount),
    totalSteps: steps,
    vms: Object.freeze([vm0.snapshot(program.registers, q0), vm1.snapshot(program.registers, q1)]),
  };
}
