import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseRegisterProgram } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, type ComparisonOp, type ExecutionSummary,
  type RegisterEntry, type RegisterInstruction, type RegisterMode, type RegisterTraceFrame,
} from './types';

const COMPARATORS: Readonly<Record<ComparisonOp, (lhs: number, rhs: number) => boolean>> = Object.freeze({
  '>': (lhs, rhs) => lhs > rhs, '<': (lhs, rhs) => lhs < rhs,
  '>=': (lhs, rhs) => lhs >= rhs, '<=': (lhs, rhs) => lhs <= rhs,
  '==': (lhs, rhs) => lhs === rhs, '!=': (lhs, rhs) => lhs !== rhs,
});

function assertNonEmpty(instructions: readonly RegisterInstruction[]): void {
  if (instructions.length === 0) throw new Error('Program must contain at least one instruction');
}

function initRegisters(instructions: readonly RegisterInstruction[]): Map<string, number> {
  const names = new Set<string>();
  for (const instr of instructions) { names.add(instr.target); names.add(instr.condReg); }
  // Pre-sort keys so Map insertion order yields deterministic snapshots without re-sorting each step.
  const regs = new Map<string, number>();
  for (const name of [...names].sort()) regs.set(name, 0);
  return regs;
}

function snapshotRegisters(regs: ReadonlyMap<string, number>): readonly RegisterEntry[] {
  return Object.freeze([...regs.entries()].map(([name, value]) => Object.freeze({ name, value })));
}

function stepMachine(regs: Map<string, number>, instr: RegisterInstruction): { applied: boolean; nextValue: number } {
  if (!COMPARATORS[instr.condOp](regs.get(instr.condReg)!, instr.condValue)) {
    return { applied: false, nextValue: regs.get(instr.target)! };
  }
  const delta = instr.op === 'inc' ? instr.amount : -instr.amount;
  const nextValue = regs.get(instr.target)! + delta;
  regs.set(instr.target, nextValue);
  return { applied: true, nextValue };
}

function formatFrameSummary(
  instr: RegisterInstruction | null, applied: boolean, currentMax: number, allTimeMax: number, policy: RegisterMetricPolicy,
): string {
  if (instr === null) return `Initial state: all registers start at 0 (${policy.label}: 0).`;
  const status = applied ? 'applied' : 'skipped';
  return `Step ${instr.index + 1}: ${instr.target} ${instr.op} ${instr.amount} if ${instr.condReg} ${instr.condOp} ${instr.condValue} (${status}) · max ${currentMax}, peak ${allTimeMax}.`;
}

function buildFrame(
  step: number, totalSteps: number, policy: RegisterMetricPolicy, executedCount: number, appliedCount: number,
  lastInstruction: RegisterInstruction | null, lastApplied: boolean, regs: ReadonlyMap<string, number>, allTimeMax: number,
): RegisterTraceFrame {
  const currentMax = Math.max(...regs.values());
  return Object.freeze({
    step, totalSteps, mode: policy.mode, executedCount, appliedCount,
    lastInstruction, lastApplied, registers: snapshotRegisters(regs), currentMax, allTimeMax,
    summary: formatFrameSummary(lastInstruction, lastApplied, currentMax, allTimeMax, policy),
  });
}

/** Executes a parsed register program and returns its final and peak register metrics. */
export function executeProgram(instructions: readonly RegisterInstruction[]): ExecutionSummary {
  assertNonEmpty(instructions);
  const regs = initRegisters(instructions);
  let allTimeMax = 0;
  let appliedCount = 0;
  for (const instr of instructions) {
    const outcome = stepMachine(regs, instr);
    if (outcome.applied) { appliedCount += 1; allTimeMax = Math.max(allTimeMax, outcome.nextValue); }
  }
  return Object.freeze({
    finalMax: Math.max(...regs.values()), allTimeMax, appliedCount, registers: snapshotRegisters(regs),
  });
}

export interface RegisterMetricPolicy {
  readonly mode: RegisterMode;
  readonly label: string;
  extractMetric(summary: ExecutionSummary): number;
}

export const FINAL_MAX_POLICY: RegisterMetricPolicy = Object.freeze({
  mode: 'final-max', label: 'Final Max', extractMetric: (summary: ExecutionSummary) => summary.finalMax,
});

export const ALL_TIME_MAX_POLICY: RegisterMetricPolicy = Object.freeze({
  mode: 'all-time-max', label: 'All-Time Max', extractMetric: (summary: ExecutionSummary) => summary.allTimeMax,
});

/** Replays a register program and emits up to `maxSteps` uniformly sampled trace frames. */
export function traceProgram(
  instructions: readonly RegisterInstruction[], policy: RegisterMetricPolicy, maxSteps: number,
): readonly RegisterTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  assertNonEmpty(instructions);
  const totalSteps = instructions.length + 1;
  const sampled = new Set(sampleTraceIndices(totalSteps, limit));
  const regs = initRegisters(instructions);
  let allTimeMax = 0;
  let appliedCount = 0;
  const frames: RegisterTraceFrame[] = [];
  if (sampled.has(0)) frames.push(buildFrame(0, totalSteps, policy, 0, 0, null, false, regs, 0));
  for (let i = 0; i < instructions.length; i += 1) {
    const instr = instructions[i]!;
    const outcome = stepMachine(regs, instr);
    if (outcome.applied) { appliedCount += 1; allTimeMax = Math.max(allTimeMax, outcome.nextValue); }
    if (sampled.has(i + 1)) {
      frames.push(buildFrame(frames.length, totalSteps, policy, i + 1, appliedCount, instr, outcome.applied, regs, allTimeMax));
    }
  }
  return Object.freeze(frames);
}

/** Policy-parameterized solver for AoC 2017 Day 8 ("I Heard You Like Registers"). */
export class RegisterMachineSolver implements PuzzleSolver<readonly RegisterInstruction[], number, RegisterTraceFrame> {
  private readonly policy: RegisterMetricPolicy;
  constructor(policy: RegisterMetricPolicy) { this.policy = policy; Object.freeze(this); }
  get mode(): RegisterMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly RegisterInstruction[] { return parseRegisterProgram(raw); }
  solve(instructions: readonly RegisterInstruction[]): number { return this.policy.extractMetric(executeProgram(instructions)); }
  trace(instructions: readonly RegisterInstruction[], options?: TraceOptions): readonly RegisterTraceFrame[] {
    return traceProgram(instructions, this.policy, options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps);
  }
}
