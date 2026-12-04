import {
  bigintLog2,
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { DEFAULT_MAX_EXEC_STEPS, parseProgram } from './parser';
import type {
  ExecutionResult,
  ExecutionTraceFrame,
  Instruction,
  Opcode,
  RegisterFile,
  RegisterInitPolicy,
  RegisterName,
} from './types';

export const DEFAULT_MAX_TRACE_STEPS = 500;

const LOG10_OF_2 = Math.LN2 / Math.LN10;

export interface StepOutcome {
  readonly nextPc: number;
  readonly registers: RegisterFile;
  readonly jumped: boolean;
}

function withRegister(regs: RegisterFile, reg: RegisterName, value: bigint): RegisterFile {
  return Object.freeze(reg === 'a' ? { a: value, b: regs.b } : { a: regs.a, b: value });
}

function condJump(shouldJump: boolean, offset: number, pc: number, regs: RegisterFile): StepOutcome {
  return Object.freeze({
    nextPc: shouldJump ? pc + offset : pc + 1,
    registers: regs,
    jumped: shouldJump,
  });
}

const STEP_HANDLERS: {
  readonly [K in Opcode]: (
    inst: Extract<Instruction, { readonly op: K }>,
    pc: number,
    regs: RegisterFile,
  ) => StepOutcome;
} = {
  hlf: (inst, pc, regs) =>
    Object.freeze({ nextPc: pc + 1, registers: withRegister(regs, inst.reg, regs[inst.reg] / 2n), jumped: false }),
  tpl: (inst, pc, regs) =>
    Object.freeze({ nextPc: pc + 1, registers: withRegister(regs, inst.reg, regs[inst.reg] * 3n), jumped: false }),
  inc: (inst, pc, regs) =>
    Object.freeze({ nextPc: pc + 1, registers: withRegister(regs, inst.reg, regs[inst.reg] + 1n), jumped: false }),
  jmp: (inst, pc, regs) =>
    Object.freeze({ nextPc: pc + inst.offset, registers: regs, jumped: true }),
  jie: (inst, pc, regs) => condJump(regs[inst.reg] % 2n === 0n, inst.offset, pc, regs),
  jio: (inst, pc, regs) => condJump(regs[inst.reg] === 1n, inst.offset, pc, regs),
};

/** Executes a single instruction against `pc` and `regs`, returning next state without mutating inputs. */
export function stepInstruction(inst: Instruction, pc: number, regs: RegisterFile): StepOutcome {
  const handler = STEP_HANDLERS[inst.op] as (i: Instruction, p: number, r: RegisterFile) => StepOutcome;
  return handler(inst, pc, regs);
}

function buildTraceFrame(
  step: number,
  pc: number,
  instruction: Instruction,
  outcome: StepOutcome,
  programLength: number,
): ExecutionTraceFrame {
  return Object.freeze({
    step,
    pc,
    nextPc: outcome.nextPc,
    instruction,
    jumped: outcome.jumped,
    registers: outcome.registers,
    halted: outcome.nextPc < 0 || outcome.nextPc >= programLength,
  });
}

function runExecution(
  program: readonly Instruction[],
  policy: RegisterInitPolicy,
  maxExecSteps: number,
  framesOut: ExecutionTraceFrame[] | null,
): ExecutionResult {
  const limit = validateMaxSteps(maxExecSteps, maxExecSteps);
  let pc = 0;
  let regs = policy.initialRegisters;
  let peakA = regs.a;
  let steps = 0;

  if (framesOut !== null) {
    framesOut.push(
      Object.freeze({ step: 0, pc: 0, nextPc: 0, instruction: null, jumped: false, registers: regs, halted: false }),
    );
  }
  while (pc >= 0 && pc < program.length) {
    if (steps >= limit) throw new Error('Program exceeded maximum execution step limit.');
    const inst = program[pc]!;
    const outcome = stepInstruction(inst, pc, regs);
    if (outcome.registers.a > peakA) peakA = outcome.registers.a;
    steps += 1;
    if (framesOut !== null) framesOut.push(buildTraceFrame(steps, pc, inst, outcome, program.length));
    pc = outcome.nextPc;
    regs = outcome.registers;
  }
  return Object.freeze({ registers: regs, stepsExecuted: steps, peakA, finalPc: pc });
}

/** Runs `program` under `policy` until halt or throws if `maxExecSteps` is exceeded. */
export function executeProgram(
  program: readonly Instruction[],
  policy: RegisterInitPolicy,
  maxExecSteps: number,
): ExecutionResult {
  return runExecution(program, policy, maxExecSteps, null);
}

function sampleFrames(rawFrames: readonly ExecutionTraceFrame[], maxSteps: number): readonly ExecutionTraceFrame[] {
  const indices = sampleTraceIndices(rawFrames.length, maxSteps);
  return Object.freeze(indices.map((idx, step) => Object.freeze({ ...rawFrames[idx]!, step })));
}

/** Parses, executes, and emits a bounded trace plus log10(a + 1) series for visualization. */
export function simulateProgramTrace(
  rawInput: string,
  policy: RegisterInitPolicy,
  maxSteps: number,
): {
  readonly program: readonly Instruction[];
  readonly result: ExecutionResult;
  readonly frames: readonly ExecutionTraceFrame[];
  readonly totalFrames: number;
  readonly aSeries: readonly number[];
} {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const program = parseProgram(rawInput);
  const rawFrames: ExecutionTraceFrame[] = [];
  const result = runExecution(program, policy, DEFAULT_MAX_EXEC_STEPS, rawFrames);
  const frames = sampleFrames(rawFrames, limit);
  const aSeries = Object.freeze(frames.map((frame) => bigintLog2(frame.registers.a + 1n) * LOG10_OF_2));
  return Object.freeze({ program, result, frames, totalFrames: rawFrames.length, aSeries });
}

/** Shared AoC 2015 Day 23 Turing Lock VM solver parameterized by initial register policy. */
export class TuringLockSolver implements Required<PuzzleSolver<readonly Instruction[], string, ExecutionTraceFrame>> {
  constructor(
    readonly policy: RegisterInitPolicy,
    readonly maxExecSteps: number,
  ) {
    validateMaxSteps(maxExecSteps, maxExecSteps);
    Object.freeze(this);
  }

  /** Parses an assembly program from raw text. */
  parse(raw: string): readonly Instruction[] {
    return parseProgram(raw);
  }

  /** Formats final register `b` as a decimal string. */
  formatAnswer(result: ExecutionResult): string {
    return result.registers.b.toString();
  }

  /** Executes the program and returns final register `b`. */
  solve(input: readonly Instruction[]): string {
    return this.formatAnswer(executeProgram(input, this.policy, this.maxExecSteps));
  }

  /** Executes the program and returns execution trace frames sampled up to `options.maxSteps`. */
  trace(input: readonly Instruction[], options?: TraceOptions): readonly ExecutionTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const rawFrames: ExecutionTraceFrame[] = [];
    runExecution(input, this.policy, this.maxExecSteps, rawFrames);
    return sampleFrames(rawFrames, limit);
  }
}
