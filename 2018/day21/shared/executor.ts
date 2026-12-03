import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { IpProgram, stepIpProgram } from '../../shared/wristDevice';
import { detectDivLoopKernel, detectHaltCheckSite } from './analyzer';
import {
  ConversionMode,
  ConversionTraceFrame,
  HaltCheckSite,
  HaltOrbitResult,
  REGISTER_COUNT,
  type DivLoopKernel,
} from './types';

function validateExecutionInputs(program: IpProgram, maxVmSteps: number): void {
  if (program.registerCount !== REGISTER_COUNT) {
    throw new RangeError(`Expected ${REGISTER_COUNT} registers, got ${program.registerCount}`);
  }
  validateMaxSteps(maxVmSteps, maxVmSteps);
}

function advanceOneStep(
  program: IpProgram,
  regs: number[],
  ip: number,
  divLoop: DivLoopKernel | null,
): number {
  if (divLoop !== null && ip === divLoop.entryIp && regs[divLoop.dividendReg]! >= 0) {
    regs[divLoop.quotientReg] = Math.floor(regs[divLoop.dividendReg]! / divLoop.divisor);
    regs[divLoop.tmpReg] = 1;
    regs[program.ipRegister] = divLoop.exitIp - 1;
    return divLoop.exitIp;
  }
  return stepIpProgram(program, regs, ip);
}

function probeHaltCandidates(
  program: IpProgram,
  haltSite: HaltCheckSite,
  divLoop: DivLoopKernel | null,
  stopAfterFirst: boolean,
  maxVmSteps: number,
): HaltOrbitResult {
  // Set r0 = -1 during Part 2 orbit probing so candidate === 0 cannot prematurely halt the VM.
  const regs = [stopAfterFirst ? 0 : -1, 0, 0, 0, 0, 0];
  const seen = new Map<number, number>();
  const candidates: number[] = [];
  let ip = 0;
  let vmSteps = 0;

  while (ip >= 0 && ip < program.length) {
    if (vmSteps >= maxVmSteps) {
      throw new RangeError(`VM execution exceeded maxVmSteps (${maxVmSteps}) at ip=${ip}`);
    }
    if (ip === haltSite.ip) {
      const candidate = regs[haltSite.compareReg]!;
      if (stopAfterFirst) return new HaltOrbitResult(candidate, candidate, null, null, [candidate], vmSteps);
      if (seen.has(candidate)) {
        return new HaltOrbitResult(candidates[0]!, candidates[candidates.length - 1]!, candidate, seen.get(candidate)!, candidates, vmSteps);
      }
      seen.set(candidate, candidates.length);
      candidates.push(candidate);
    }
    ip = advanceOneStep(program, regs, ip, divLoop);
    vmSteps += 1;
  }
  throw new RangeError('Program halted unexpectedly without completing halt-candidate collection');
}

/**
 * Executes a 6-register `#ip` program until the first `eqrr` halt comparison
 * (`stopAfterFirst = true`) or until a candidate repeats (`stopAfterFirst = false`).
 */
export function collectHaltCandidates(
  program: IpProgram,
  stopAfterFirst: boolean,
  allowDivFastForward: boolean,
  maxVmSteps: number,
): HaltOrbitResult {
  validateExecutionInputs(program, maxVmSteps);
  const haltSite = detectHaltCheckSite(program);
  const divLoop = allowDivFastForward ? detectDivLoopKernel(program) : null;
  return probeHaltCandidates(program, haltSite, divLoop, stopAfterFirst, maxVmSteps);
}

function makeFewestFrame(
  stepIndex: number,
  vmSteps: number,
  ip: number,
  executedIp: number | null,
  regs: readonly number[],
  haltSite: HaltCheckSite,
): ConversionTraceFrame {
  const atHalt = ip === haltSite.ip;
  const candidate = atHalt ? regs[haltSite.compareReg]! : null;
  return new ConversionTraceFrame({
    mode: 'fewest-steps',
    stepIndex,
    vmSteps,
    ip,
    executedIp,
    regs,
    compareReg: haltSite.compareReg,
    haltCheckIp: haltSite.ip,
    candidatesCount: atHalt ? 1 : 0,
    candidateIndex: atHalt ? 0 : null,
    activeCandidate: candidate,
    firstValue: candidate,
    lastUniqueValue: candidate,
    repeatValue: null,
    repeatIndex: null,
  });
}

function traceFewestSteps(program: IpProgram, maxVmSteps: number, limit: number): readonly ConversionTraceFrame[] {
  validateExecutionInputs(program, maxVmSteps);
  const haltSite = detectHaltCheckSite(program);
  const divLoop = detectDivLoopKernel(program);
  const regs = [0, 0, 0, 0, 0, 0];
  let ip = 0;
  let vmSteps = 0;
  const rawFrames: ConversionTraceFrame[] = [makeFewestFrame(0, 0, 0, null, regs, haltSite)];

  while (ip !== haltSite.ip && ip >= 0 && ip < program.length) {
    if (vmSteps >= maxVmSteps) {
      throw new RangeError(`VM trace exceeded maxVmSteps (${maxVmSteps}) at ip=${ip}`);
    }
    const executedIp = ip;
    ip = advanceOneStep(program, regs, ip, divLoop);
    vmSteps += 1;
    rawFrames.push(makeFewestFrame(rawFrames.length, vmSteps, ip, executedIp, regs, haltSite));
  }
  if (ip !== haltSite.ip) {
    throw new RangeError('Program halted unexpectedly before reaching halt comparison site');
  }
  return Object.freeze(sampleTraceIndices(rawFrames.length, limit).map((idx) => rawFrames[idx]!));
}

function makeOrbitFrame(
  idx: number,
  stepIndex: number,
  orbit: HaltOrbitResult,
  haltSite: HaltCheckSite,
): ConversionTraceFrame {
  const isClosing = idx === orbit.candidates.length;
  const lastIdx = isClosing ? orbit.candidates.length - 1 : idx;
  return new ConversionTraceFrame({
    mode: 'most-steps',
    stepIndex,
    vmSteps: orbit.vmSteps,
    ip: haltSite.ip,
    executedIp: haltSite.ip,
    regs: null,
    compareReg: haltSite.compareReg,
    haltCheckIp: haltSite.ip,
    candidatesCount: isClosing ? orbit.candidates.length : idx + 1,
    candidateIndex: idx,
    activeCandidate: isClosing ? orbit.repeatValue! : orbit.candidates[idx]!,
    firstValue: orbit.firstValue,
    lastUniqueValue: orbit.candidates[lastIdx]!,
    repeatValue: isClosing ? orbit.repeatValue : null,
    repeatIndex: isClosing ? orbit.repeatIndex : null,
  });
}

/** Captures up to `maxSteps` bounded frames for Part 1 VM execution or Part 2 orbit playback. */
export function traceConversion(
  program: IpProgram,
  mode: ConversionMode,
  maxVmSteps: number,
  maxSteps: number,
): readonly ConversionTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  if (mode === 'fewest-steps') {
    return traceFewestSteps(program, maxVmSteps, limit);
  }
  const orbit = collectHaltCandidates(program, false, true, maxVmSteps);
  const haltSite = detectHaltCheckSite(program);
  const indices = sampleTraceIndices(orbit.candidates.length + 1, limit);
  return Object.freeze(indices.map((idx, stepIndex) => makeOrbitFrame(idx, stepIndex, orbit, haltSite)));
}
