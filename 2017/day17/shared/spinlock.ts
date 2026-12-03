import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseSpinlockStep } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, PART1_INSERTIONS, PART2_INSERTIONS,
  type SpinlockInput, type SpinlockMode, type SpinlockTraceFrame,
} from './types';

const WINDOW_RADIUS = 6;
const WINDOW_SIZE = WINDOW_RADIUS * 2 + 1;

export interface AfterZeroUpdate {
  readonly insertedValue: number;
  readonly bufferLength: number;
}

export interface SpinlockPolicy {
  readonly mode: SpinlockMode;
  readonly insertions: number;
  solve(stepSize: number): number;
  trace(stepSize: number, limit: number): readonly SpinlockTraceFrame[];
}

function validateSpinlockArgs(stepSize: number, insertions: number): void {
  if (!Number.isInteger(stepSize) || stepSize < 1) {
    throw new RangeError(`stepSize must be a positive integer, got ${stepSize}`);
  }
  if (!Number.isInteger(insertions) || insertions < 0) {
    throw new RangeError(`insertions must be a non-negative integer, got ${insertions}`);
  }
}

/** Simulates the full circular spinlock buffer for `insertions` steps. */
export function simulateSpinlockBuffer(
  stepSize: number,
  insertions: number,
): { readonly buffer: readonly number[]; readonly currentPos: number } {
  validateSpinlockArgs(stepSize, insertions);
  const buffer = [0];
  let currentPos = 0;
  for (let v = 1; v <= insertions; v += 1) {
    currentPos = ((currentPos + stepSize) % buffer.length) + 1;
    buffer.splice(currentPos, 0, v);
  }
  return Object.freeze({ buffer: Object.freeze(buffer), currentPos });
}

/** Computes the value after `0` in O(stepSize * log N) time via non-wrapping skip-ahead. */
export function findValueAfterZero(stepSize: number, insertions: number): number {
  const updates = collectAfterZeroUpdates(stepSize, insertions);
  return updates.length === 0 ? 0 : updates[updates.length - 1]!.insertedValue;
}

/** Records every index-1 overwrite event using the O(stepSize * log N) skip-ahead loop. */
export function collectAfterZeroUpdates(stepSize: number, insertions: number): readonly AfterZeroUpdate[] {
  validateSpinlockArgs(stepSize, insertions);
  const updates: AfterZeroUpdate[] = [];
  let len = 1;
  let pos = 0;
  while (len <= insertions) {
    const skip = Math.floor((len - pos - 1) / stepSize);
    if (skip > 0) {
      const jump = Math.min(skip, insertions - len + 1);
      pos += jump * (stepSize + 1);
      len += jump;
    } else {
      pos = ((pos + stepSize) % len) + 1;
      if (pos === 1) updates.push(Object.freeze({ insertedValue: len, bufferLength: len + 1 }));
      len += 1;
    }
  }
  return Object.freeze(updates);
}

function extractAfterLastWindow(
  buffer: readonly number[],
  currentPos: number,
): { readonly windowValues: readonly number[]; readonly windowFocusOffset: number } {
  const len = buffer.length;
  if (len <= WINDOW_SIZE) {
    return { windowValues: Object.freeze(buffer.slice()), windowFocusOffset: (currentPos + 1) % len };
  }
  const values: number[] = [];
  for (let offset = -WINDOW_RADIUS; offset <= WINDOW_RADIUS; offset += 1) {
    values.push(buffer[(currentPos + offset + len) % len]!);
  }
  return { windowValues: Object.freeze(values), windowFocusOffset: WINDOW_RADIUS + 1 };
}

function buildAfterLastFrame(buffer: readonly number[], step: number, currentPos: number): SpinlockTraceFrame {
  const focusValue = buffer[(currentPos + 1) % buffer.length]!;
  const { windowValues, windowFocusOffset } = extractAfterLastWindow(buffer, currentPos);
  const summary = step === 0
    ? 'Initial buffer [0] at position 0.'
    : `Inserted ${step} at index ${currentPos}; next value is ${focusValue}.`;
  return Object.freeze({
    step, totalSteps: PART1_INSERTIONS, mode: 'after-last', insertedValue: step,
    bufferLength: buffer.length, currentPos, focusValue, windowValues, windowFocusOffset, summary,
  });
}

function traceAfterLast(stepSize: number, limit: number): readonly SpinlockTraceFrame[] {
  const sampled = sampleTraceIndices(PART1_INSERTIONS + 1, limit);
  const frames: SpinlockTraceFrame[] = [];
  const buffer = [0];
  let currentPos = 0;
  let cursor = 0;
  if (sampled[cursor] === 0) { frames.push(buildAfterLastFrame(buffer, 0, 0)); cursor += 1; }
  for (let v = 1; v <= PART1_INSERTIONS; v += 1) {
    currentPos = ((currentPos + stepSize) % buffer.length) + 1;
    buffer.splice(currentPos, 0, v);
    if (sampled[cursor] === v) { frames.push(buildAfterLastFrame(buffer, v, currentPos)); cursor += 1; }
  }
  return Object.freeze(frames);
}

function buildZeroFrame(
  step: number, insertedValue: number, bufferLength: number, currentPos: number, focusValue: number, summary: string,
): SpinlockTraceFrame {
  const windowValues = bufferLength === 1 ? Object.freeze([0]) : Object.freeze([0, focusValue]);
  return Object.freeze({
    step, totalSteps: PART2_INSERTIONS, mode: 'after-zero', insertedValue, bufferLength,
    currentPos, focusValue, windowValues, windowFocusOffset: bufferLength === 1 ? 0 : 1, summary,
  });
}

function traceAfterZero(stepSize: number, limit: number): readonly SpinlockTraceFrame[] {
  const updates = collectAfterZeroUpdates(stepSize, PART2_INSERTIONS);
  const candidates: SpinlockTraceFrame[] = [
    buildZeroFrame(0, 0, 1, 0, 0, 'Initial buffer [0]; 0 stays anchored at index 0.'),
  ];
  for (const u of updates) {
    candidates.push(buildZeroFrame(
      u.insertedValue, u.insertedValue, u.bufferLength, 1, u.insertedValue,
      `Step ${u.insertedValue.toLocaleString('en-US')} wrote ${u.insertedValue} at index 1.`,
    ));
  }
  const finalFocus = updates[updates.length - 1]!.insertedValue;
  candidates.push(buildZeroFrame(
    PART2_INSERTIONS, PART2_INSERTIONS, PART2_INSERTIONS + 1, 1, finalFocus,
    `Completed ${PART2_INSERTIONS.toLocaleString('en-US')} insertions; value after 0 is ${finalFocus}.`,
  ));
  return Object.freeze(sampleTraceIndices(candidates.length, limit).map((idx) => candidates[idx]!));
}

export const AFTER_LAST_POLICY: SpinlockPolicy = Object.freeze({
  mode: 'after-last',
  insertions: PART1_INSERTIONS,
  solve(stepSize: number): number {
    const { buffer, currentPos } = simulateSpinlockBuffer(stepSize, PART1_INSERTIONS);
    return buffer[(currentPos + 1) % buffer.length]!;
  },
  trace: traceAfterLast,
});

export const AFTER_ZERO_POLICY: SpinlockPolicy = Object.freeze({
  mode: 'after-zero',
  insertions: PART2_INSERTIONS,
  solve(stepSize: number): number { return findValueAfterZero(stepSize, PART2_INSERTIONS); },
  trace: traceAfterZero,
});

/** Shared policy-driven solver for AoC 2017 Day 17 Parts 1 and 2. */
export class SpinlockSolver implements PuzzleSolver<SpinlockInput, number, SpinlockTraceFrame> {
  private readonly policy: SpinlockPolicy;
  constructor(policy: SpinlockPolicy) { this.policy = policy; }
  get mode(): SpinlockMode { return this.policy.mode; }
  parse(raw: string): SpinlockInput { return parseSpinlockStep(raw); }
  solve(input: SpinlockInput): number { return this.policy.solve(input.stepSize); }
  trace(input: SpinlockInput, options?: TraceOptions): readonly SpinlockTraceFrame[] {
    return this.policy.trace(input.stepSize, validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS));
  }
}
