import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseJumpOffsets } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, MAX_LOCAL_WINDOW, type TrampolineMode, type TrampolineTraceFrame } from './types';

export interface TrampolinePolicy {
  readonly mode: TrampolineMode;
  readonly label: string;
  runCount(tape: Int32Array): number;
  runSampled(tape: Int32Array, targets: readonly number[], totalSteps: number): readonly TrampolineTraceFrame[];
}

function assertNonEmptyOffsets(offsets: readonly number[]): void {
  if (offsets.length === 0) throw new Error('Jump offset tape must contain at least one instruction');
}

export function captureWindowFrame(
  tape: Int32Array, mode: TrampolineMode, stepIdx: number, totalFrames: number,
  executedSteps: number, pc: number, maxPcReached: number,
): TrampolineTraceFrame {
  const len = tape.length;
  const exited = pc < 0 || pc >= len;
  const clampedPc = Math.max(0, Math.min(len - 1, pc));
  const count = Math.min(len, MAX_LOCAL_WINDOW);
  const windowStart = Math.max(0, Math.min(len - count, clampedPc - Math.floor(count / 2)));
  const windowOffsets: number[] = [];
  for (let i = 0; i < count; i += 1) windowOffsets.push(tape[windowStart + i]!);
  const summary = exited
    ? `Exited after ${executedSteps} jumps (pc=${pc})`
    : `Step ${executedSteps}: pc=${pc}, offset=${tape[pc]!}`;
  return Object.freeze({
    step: stepIdx, totalSteps: totalFrames, mode, executedSteps, pc, exited,
    tapeLength: len, maxPcReached, windowStart, windowOffsets: Object.freeze(windowOffsets), summary,
  });
}

function countIncrementAlways(tape: Int32Array): number {
  const len = tape.length;
  let pc = 0;
  let steps = 0;
  while (pc >= 0 && pc < len) {
    const offset = tape[pc]!;
    tape[pc] = offset + 1;
    pc += offset;
    steps += 1;
  }
  return steps;
}

function countStrangerOffset(tape: Int32Array): number {
  const len = tape.length;
  let pc = 0;
  let steps = 0;
  while (pc >= 0 && pc < len) {
    const offset = tape[pc]!;
    tape[pc] = offset >= 3 ? offset - 1 : offset + 1;
    pc += offset;
    steps += 1;
  }
  return steps;
}

function runMonomorphicLoop(tape: Int32Array, decrementAtThree: boolean): number {
  return decrementAtThree ? countStrangerOffset(tape) : countIncrementAlways(tape);
}

function sampleLoop(
  tape: Int32Array, targets: readonly number[], totalSteps: number,
  mode: TrampolineMode, decrementAtThree: boolean,
): readonly TrampolineTraceFrame[] {
  const len = tape.length;
  const frames: TrampolineTraceFrame[] = [];
  let pc = 0;
  let steps = 0;
  let maxPcReached = 0;
  let targetPos = 0;
  let nextTarget = targets[0]!;
  for (;;) {
    if (steps === nextTarget) {
      frames.push(captureWindowFrame(tape, mode, targetPos, totalSteps, steps, pc, maxPcReached));
      targetPos += 1;
      nextTarget = targetPos < targets.length ? targets[targetPos]! : -1;
    }
    if (pc < 0 || pc >= len) break;
    if (pc > maxPcReached) maxPcReached = pc;
    const offset = tape[pc]!;
    tape[pc] = decrementAtThree && offset >= 3 ? offset - 1 : offset + 1;
    pc += offset;
    steps += 1;
  }
  return Object.freeze(frames);
}

function createPolicy(mode: TrampolineMode, label: string, decrementAtThree: boolean): TrampolinePolicy {
  return Object.freeze({
    mode,
    label,
    runCount(tape: Int32Array): number {
      return runMonomorphicLoop(tape, decrementAtThree);
    },
    runSampled(tape: Int32Array, targets: readonly number[], totalSteps: number): readonly TrampolineTraceFrame[] {
      return sampleLoop(tape, targets, totalSteps, mode, decrementAtThree);
    },
  });
}

export const INCREMENT_ALWAYS_POLICY: TrampolinePolicy = createPolicy('increment-always', 'Always +1', false);

export const STRANGER_OFFSET_POLICY: TrampolinePolicy = createPolicy(
  'stranger-offset', 'Stranger -1 if >= 3 else +1', true,
);

/** Pure TS solver for Advent of Code 2017 Day 5 trampoline mazes. */
export class TrampolineMazeSolver implements PuzzleSolver<readonly number[], number, TrampolineTraceFrame> {
  private readonly policy: TrampolinePolicy;

  constructor(policy: TrampolinePolicy) {
    this.policy = policy;
  }

  get mode(): TrampolineMode {
    return this.policy.mode;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): readonly number[] {
    return parseJumpOffsets(raw);
  }

  solve(offsets: readonly number[]): number {
    assertNonEmptyOffsets(offsets);
    return this.policy.runCount(Int32Array.from(offsets));
  }

  trace(offsets: readonly number[], options?: TraceOptions): readonly TrampolineTraceFrame[] {
    assertNonEmptyOffsets(offsets);
    const maxSteps = validateMaxSteps(
      options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps,
      DEFAULT_MAX_TRACE_STEPS,
    );
    const totalJumps = this.policy.runCount(Int32Array.from(offsets));
    const totalSteps = totalJumps + 1;
    const targets = sampleTraceIndices(totalSteps, maxSteps);
    return this.policy.runSampled(Int32Array.from(offsets), targets, totalSteps);
  }
}
