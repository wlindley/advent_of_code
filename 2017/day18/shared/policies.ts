import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { DuetVm } from './machine';
import { parseDuetProgram } from './parser';
import { FifoQueue } from './queue';
import { runDualChannel, runSoundRecovery, syncDualWait } from './runner';
import {
  DEFAULT_MAX_INSTRUCTIONS,
  DEFAULT_MAX_TRACE_STEPS,
  type DuetMode,
  type DuetProgram,
  type DuetTraceFrame,
  type VmSnapshot,
} from './types';

export interface DuetExecutionPolicy {
  readonly mode: DuetMode;
  solve(program: DuetProgram, maxInstructions: number): bigint;
  trace(program: DuetProgram, maxSteps: number, maxInstructions: number): readonly DuetTraceFrame[];
}

function makeFrame(
  step: number,
  totalSteps: number,
  mode: DuetMode,
  vms: readonly VmSnapshot[],
  recoveredFrequency: bigint | null,
  eventLabel: string,
  summary: string,
): DuetTraceFrame {
  return Object.freeze({ step, totalSteps, mode, vms: Object.freeze(vms), recoveredFrequency, eventLabel, summary });
}

function traceSound(program: DuetProgram, maxSteps: number, maxInstructions: number): readonly DuetTraceFrame[] {
  const { totalSteps } = runSoundRecovery(program, maxInstructions);
  const targets = new Set(sampleTraceIndices(totalSteps + 1, maxSteps));
  const frames: DuetTraceFrame[] = [];
  const empty = new FifoQueue<bigint>();
  if (targets.has(0)) {
    const initVm = new DuetVm(0, 0n);
    frames.push(makeFrame(0, totalSteps, 'sound', [initVm.snapshot(program.registers, empty)], null, 'init', 'Initial VM state'));
  }
  runSoundRecovery(program, maxInstructions, (step, vm, recovered, label) => {
    if (targets.has(step)) {
      frames.push(makeFrame(step, totalSteps, 'sound', [vm.snapshot(program.registers, empty)], recovered, label, `Step ${step}: ${label}`));
    }
  });
  return Object.freeze(frames);
}

function traceDual(program: DuetProgram, maxSteps: number, maxInstructions: number): readonly DuetTraceFrame[] {
  const { totalSteps } = runDualChannel(program, maxInstructions, 'lockstep');
  const targets = new Set(sampleTraceIndices(totalSteps + 1, maxSteps));
  const frames: DuetTraceFrame[] = [];
  if (targets.has(0)) {
    const q0 = new FifoQueue<bigint>();
    const q1 = new FifoQueue<bigint>();
    const vm0 = new DuetVm(0, 0n);
    const vm1 = new DuetVm(1, 1n);
    syncDualWait(vm0, q0, program.instructions);
    syncDualWait(vm1, q1, program.instructions);
    frames.push(makeFrame(0, totalSteps, 'dual', [vm0.snapshot(program.registers, q0), vm1.snapshot(program.registers, q1)], null, 'init', 'Initial dual-channel state'));
  }
  runDualChannel(program, maxInstructions, 'lockstep', (step, vm0, vm1, q0, q1, label) => {
    if (targets.has(step)) {
      frames.push(makeFrame(step, totalSteps, 'dual', [vm0.snapshot(program.registers, q0), vm1.snapshot(program.registers, q1)], null, label, `Step ${step}: ${label}`));
    }
  });
  return Object.freeze(frames);
}

export const SOUND_RECOVERY_POLICY: DuetExecutionPolicy = {
  mode: 'sound',
  solve: (program, maxInstructions) => runSoundRecovery(program, maxInstructions).recovered,
  trace: traceSound,
};

export const DUAL_CHANNEL_POLICY: DuetExecutionPolicy = {
  mode: 'dual',
  solve: (program, maxInstructions) => runDualChannel(program, maxInstructions, 'lockstep').program1Sends,
  trace: traceDual,
};

/** Polymorphic PuzzleSolver executing Duet programs under a sound or dual-channel policy. */
export class DuetSolver implements PuzzleSolver<DuetProgram, bigint, DuetTraceFrame> {
  private readonly policy: DuetExecutionPolicy;
  private readonly maxInstructions: number;

  constructor(policy: DuetExecutionPolicy, maxInstructions?: number) {
    this.policy = policy;
    this.maxInstructions = maxInstructions ?? DEFAULT_MAX_INSTRUCTIONS;
  }

  get mode(): DuetMode {
    return this.policy.mode;
  }

  parse(raw: string): DuetProgram {
    return parseDuetProgram(raw);
  }

  solve(input: DuetProgram): bigint {
    return this.policy.solve(input, this.maxInstructions);
  }

  trace(input: DuetProgram, options?: TraceOptions): readonly DuetTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(input, limit, this.maxInstructions);
  }
}
