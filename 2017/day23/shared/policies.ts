import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { CoprocessorVm, runToHalt } from './machine';
import { parseCoprocessorProgram } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DEFAULT_MAX_VM_STEPS,
  RECENT_CHECKS_LIMIT,
  type CoprocessorMode,
  type CoprocessorProgram,
  type CoprocessorTraceFrame,
  type FactorCheckRecord,
} from './types';

export interface CoprocessorPolicy {
  readonly mode: CoprocessorMode;
  readonly initialA: bigint;
  readonly accelerate: boolean;
  readonly metricLabel: string;
  extractAnswer(vm: CoprocessorVm): bigint;
}

export const DEBUG_MUL_COUNT_POLICY: CoprocessorPolicy = {
  mode: 'debug',
  initialA: 0n,
  accelerate: false,
  metricLabel: 'Mul Count',
  extractAnswer: (vm) => vm.totalMuls,
};

export const RELEASE_H_VALUE_POLICY: CoprocessorPolicy = {
  mode: 'release',
  initialA: 1n,
  accelerate: true,
  metricLabel: 'Register h',
  extractAnswer: (vm) => vm.register('h'),
};

function makeFrame(
  step: number,
  totalSteps: number,
  mode: CoprocessorMode,
  vm: CoprocessorVm,
  executedIp: number | null,
  recentChecks: readonly FactorCheckRecord[],
  eventLabel: string,
  summary: string,
): CoprocessorTraceFrame {
  return Object.freeze({
    step,
    totalSteps,
    mode,
    ip: vm.currentIp,
    executedIp,
    halted: vm.isHalted,
    registers: vm.snapshotRegisters(),
    mulCount: vm.totalMuls,
    recentChecks: Object.freeze([...recentChecks]),
    eventLabel,
    summary,
  });
}

function traceProgram(
  program: CoprocessorProgram,
  policy: CoprocessorPolicy,
  maxSteps: number,
  maxVmSteps: number,
): readonly CoprocessorTraceFrame[] {
  const probe = new CoprocessorVm(program, policy.initialA, policy.accelerate);
  const totalSteps = runToHalt(probe, maxVmSteps);
  const targets = new Set(sampleTraceIndices(totalSteps + 1, maxSteps));
  const frames: CoprocessorTraceFrame[] = [];
  const vm = new CoprocessorVm(program, policy.initialA, policy.accelerate);
  const recentChecks: FactorCheckRecord[] = [];

  if (targets.has(0)) {
    frames.push(makeFrame(0, totalSteps, policy.mode, vm, null, recentChecks, 'init', 'Initial coprocessor state'));
  }
  for (let step = 1; step <= totalSteps; step += 1) {
    const outcome = vm.step();
    if (outcome.factorCheck !== null) {
      recentChecks.push(outcome.factorCheck);
      if (recentChecks.length > RECENT_CHECKS_LIMIT) recentChecks.shift();
    }
    if (targets.has(step)) {
      frames.push(
        makeFrame(step, totalSteps, policy.mode, vm, outcome.executedIp, recentChecks, outcome.eventLabel, `Step ${step}: ${outcome.eventLabel}`),
      );
    }
  }
  return Object.freeze(frames);
}

/** Polymorphic PuzzleSolver executing Coprocessor programs under debug or release policy. */
export class CoprocessorSolver implements PuzzleSolver<CoprocessorProgram, bigint, CoprocessorTraceFrame> {
  private readonly policy: CoprocessorPolicy;
  private readonly maxVmSteps: number;

  constructor(policy: CoprocessorPolicy, maxVmSteps?: number) {
    this.policy = policy;
    this.maxVmSteps = maxVmSteps ?? DEFAULT_MAX_VM_STEPS;
  }

  get mode(): CoprocessorMode {
    return this.policy.mode;
  }

  parse(raw: string): CoprocessorProgram {
    return parseCoprocessorProgram(raw);
  }

  solve(input: CoprocessorProgram): bigint {
    const vm = new CoprocessorVm(input, this.policy.initialA, this.policy.accelerate);
    runToHalt(vm, this.maxVmSteps);
    return this.policy.extractAnswer(vm);
  }

  trace(input: CoprocessorProgram, options?: TraceOptions): readonly CoprocessorTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceProgram(input, this.policy, limit, this.maxVmSteps);
  }
}
