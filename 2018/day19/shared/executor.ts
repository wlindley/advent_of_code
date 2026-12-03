import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { IpProgram, stepIpProgram } from '../../shared/wristDevice';
import { collectDivisors, detectDivisorKernel } from './kernel';
import {
  DEFAULT_MAX_EXEC_STEPS,
  FlowMode,
  FlowRunResult,
  FlowTraceFrame,
  REGISTER_COUNT,
  type DivisorKernel,
} from './types';

function validateRunInputs(program: IpProgram, initialR0: number, maxExecSteps: number): void {
  if (program.registerCount !== REGISTER_COUNT) {
    throw new RangeError(`Expected ${REGISTER_COUNT} registers, got ${program.registerCount}`);
  }
  if (!Number.isSafeInteger(initialR0)) {
    throw new RangeError(`initialR0 must be a safe integer, got ${initialR0}`);
  }
  validateMaxSteps(maxExecSteps, maxExecSteps);
}

function fastForwardKernel(
  program: IpProgram,
  regs: number[],
  kernel: DivisorKernel,
): { readonly target: number; readonly divisors: readonly number[] } {
  const target = regs[kernel.targetReg]!;
  const divisors = collectDivisors(target);
  let divisorSum = 0;
  for (const d of divisors) divisorSum += d;
  regs[kernel.accReg] = regs[kernel.accReg]! + divisorSum;
  regs[kernel.outerReg] = target + 1;
  regs[kernel.innerReg] = target + 1;
  regs[kernel.tmpReg] = 1;
  // Matches instruction 14 (`addr tmp ip -> ip`) exiting to ip = 15 + 1 = 16.
  regs[program.ipRegister] = 15;
  return { target, divisors };
}

interface SimulationOutcome {
  readonly result: FlowRunResult;
  readonly rawFrames: readonly FlowTraceFrame[];
}

function simulateFlow(
  program: IpProgram,
  initialR0: number,
  allowFastForward: boolean,
  maxExecSteps: number,
  mode: FlowMode | null,
): SimulationOutcome {
  validateRunInputs(program, initialR0, maxExecSteps);
  const regs = [initialR0, 0, 0, 0, 0, 0];
  let ip = 0;
  let steps = 0;
  let fastForwardedTarget: number | null = null;
  let divisors: readonly number[] = Object.freeze([]);
  const kernel = allowFastForward ? detectDivisorKernel(program) : null;
  const rawFrames: FlowTraceFrame[] = [];

  while (ip >= 0 && ip < program.length) {
    if (steps >= maxExecSteps) {
      throw new RangeError(`Execution exceeded maxSteps (${maxExecSteps}) at ip=${ip}`);
    }
    const executedIp = ip;
    if (kernel !== null && ip === 1 && regs[kernel.targetReg]! >= 1) {
      const ff = fastForwardKernel(program, regs, kernel);
      fastForwardedTarget = ff.target;
      divisors = ff.divisors;
      ip = 16;
    } else {
      ip = stepIpProgram(program, regs, ip);
    }
    steps += 1;
    if (mode !== null) {
      const halted = ip < 0 || ip >= program.length;
      rawFrames.push(new FlowTraceFrame(mode, steps, executedIp, ip, regs, halted, fastForwardedTarget, divisors));
    }
  }

  return {
    result: new FlowRunResult(regs, steps, fastForwardedTarget, divisors),
    rawFrames,
  };
}

/**
 * Executes an `#ip`-bound 6-register program to completion, optionally fast-forwarding
 * detected O(N^2) divisor-sum kernels in O(sqrt(N)) time while preserving exact register state.
 */
export function runFlowProgram(
  program: IpProgram,
  initialR0: number,
  allowFastForward: boolean,
  maxSteps: number,
): FlowRunResult {
  return simulateFlow(program, initialR0, allowFastForward, maxSteps, null).result;
}

/** Captures up to `maxSteps` uniformly sampled execution frames (preserving start and halt). */
export function traceFlowProgram(
  program: IpProgram,
  initialR0: number,
  mode: FlowMode,
  maxSteps: number,
): readonly FlowTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const { rawFrames } = simulateFlow(program, initialR0, true, DEFAULT_MAX_EXEC_STEPS, mode);
  const indices = sampleTraceIndices(rawFrames.length, limit);
  return Object.freeze(indices.map((idx) => rawFrames[idx]!));
}
