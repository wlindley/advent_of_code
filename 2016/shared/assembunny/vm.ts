import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { formatInstruction } from './parser';
import { tryPeepholeStep } from './peephole';
import {
  REGISTER_INDEX,
  type AssembunnyInstruction,
  type AssembunnyOutputCallback,
  type AssembunnyRunOptions,
  type AssembunnyRunResult,
  type AssembunnyTraceFrame,
  type Operand,
  type RegisterState,
} from './types';

interface StepOutcome {
  readonly nextIp: number;
  readonly stopEarly: boolean;
}

function toRegisterState(regs: readonly number[]): RegisterState {
  return Object.freeze({ a: regs[0]!, b: regs[1]!, c: regs[2]!, d: regs[3]! });
}

function resolveOperand(operand: Operand, regs: readonly number[]): number {
  return operand.kind === 'lit' ? operand.value : regs[REGISTER_INDEX[operand.reg]]!;
}

function toggleInstruction(inst: AssembunnyInstruction): AssembunnyInstruction {
  const op = inst.arg2 === null ? (inst.op === 'inc' ? 'dec' : 'inc') : inst.op === 'jnz' ? 'cpy' : 'jnz';
  return Object.freeze({ op, arg1: inst.arg1, arg2: inst.arg2 });
}

function applyRegisterOp(inst: AssembunnyInstruction, regs: number[]): void {
  if (inst.op === 'cpy') {
    if (inst.arg2!.kind === 'reg') regs[REGISTER_INDEX[inst.arg2!.reg]] = resolveOperand(inst.arg1, regs);
    return;
  }
  if (inst.arg1.kind === 'reg') {
    regs[REGISTER_INDEX[inst.arg1.reg]]! += inst.op === 'inc' ? 1 : -1;
  }
}

function stepSingleInstruction(
  code: AssembunnyInstruction[],
  ip: number,
  regs: number[],
  outputs: number[],
  onOutput: AssembunnyOutputCallback | null,
): StepOutcome {
  const inst = code[ip]!;
  if (inst.op === 'cpy' || inst.op === 'inc' || inst.op === 'dec') {
    applyRegisterOp(inst, regs);
    return { nextIp: ip + 1, stopEarly: false };
  }
  if (inst.op === 'jnz') {
    const cond = resolveOperand(inst.arg1, regs);
    return { nextIp: cond !== 0 ? ip + resolveOperand(inst.arg2!, regs) : ip + 1, stopEarly: false };
  }
  if (inst.op === 'tgl') {
    const target = ip + resolveOperand(inst.arg1, regs);
    if (target >= 0 && target < code.length) code[target] = toggleInstruction(code[target]!);
    return { nextIp: ip + 1, stopEarly: false };
  }
  const value = resolveOperand(inst.arg1, regs);
  outputs.push(value);
  return { nextIp: ip + 1, stopEarly: onOutput !== null && !onOutput(value, toRegisterState(regs), ip) };
}

function createTraceFrame(
  step: number,
  executedCycles: number,
  ip: number,
  instructionText: string,
  accelerated: string | null,
  regs: readonly number[],
  halted: boolean,
): AssembunnyTraceFrame {
  return Object.freeze({
    step,
    executedCycles,
    ip,
    instructionText,
    accelerated,
    registers: toRegisterState(regs),
    halted,
  });
}

function executeVm(
  program: readonly AssembunnyInstruction[],
  options: AssembunnyRunOptions,
  frames: AssembunnyTraceFrame[] | null,
): AssembunnyRunResult {
  const maxSteps = validateMaxSteps(options.maxSteps, options.maxSteps);
  const code = program.slice();
  const regs = [options.initialRegisters.a, options.initialRegisters.b, options.initialRegisters.c, options.initialRegisters.d];
  const outputs: number[] = [];
  let ip = 0;
  let steps = 0;
  let cycles = 0;
  if (frames !== null) {
    frames.push(createTraceFrame(0, 0, 0, code.length > 0 ? formatInstruction(code[0]!) : 'HALT', null, regs, code.length === 0));
  }
  while (ip >= 0 && ip < code.length) {
    if (steps >= maxSteps) throw new RangeError('Assembunny execution exceeded maxSteps');
    const instText = formatInstruction(code[ip]!);
    const peep = options.enablePeephole ? tryPeepholeStep(code, ip, regs) : null;
    const outcome = peep === null ? stepSingleInstruction(code, ip, regs, outputs, options.onOutput) : { nextIp: peep.nextIp, stopEarly: false };
    steps += 1;
    cycles += peep === null ? 1 : peep.cycles;
    const halted = !outcome.stopEarly && (outcome.nextIp < 0 || outcome.nextIp >= code.length);
    if (frames !== null) frames.push(createTraceFrame(steps, cycles, ip, instText, peep === null ? null : peep.label, regs, halted));
    ip = outcome.nextIp;
    if (outcome.stopEarly) return Object.freeze({ registers: toRegisterState(regs), steps, halted: false, outputs: Object.freeze(outputs) });
  }
  return Object.freeze({ registers: toRegisterState(regs), steps, halted: true, outputs: Object.freeze(outputs) });
}

/** Runs a parsed Assembunny program with optional peephole loop acceleration. */
export function runAssembunny(
  program: readonly AssembunnyInstruction[],
  options: AssembunnyRunOptions,
): AssembunnyRunResult {
  return executeVm(program, options, null);
}

/** Executes a parsed Assembunny program and returns uniformly sampled trace frames. */
export function traceAssembunny(
  program: readonly AssembunnyInstruction[],
  options: AssembunnyRunOptions,
  maxTraceFrames: number,
): readonly AssembunnyTraceFrame[] {
  const limit = validateMaxSteps(maxTraceFrames, maxTraceFrames);
  const allFrames: AssembunnyTraceFrame[] = [];
  executeVm(program, options, allFrames);
  const indices = sampleTraceIndices(allFrames.length, limit);
  return Object.freeze(indices.map((index) => allFrames[index]!));
}
