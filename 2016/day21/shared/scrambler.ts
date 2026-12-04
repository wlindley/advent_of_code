import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseScrambleProgram } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type ScrambleDirection,
  type ScrambleOperation,
  type ScramblerFrame,
  type ScramblerInput,
} from './types';

function stepOperationIndex(step: number, total: number, direction: ScrambleDirection): number {
  return direction === 'forward' ? step : total - 1 - step;
}

function applyInDirection(
  op: ScrambleOperation,
  chars: readonly string[],
  direction: ScrambleDirection,
): readonly string[] {
  return direction === 'forward' ? op.apply(chars) : op.invert(chars);
}

function formatOperationLabel(op: ScrambleOperation, direction: ScrambleDirection): string {
  return direction === 'forward' ? op.description : `invert: ${op.description}`;
}

function diffIndices(before: readonly string[], after: readonly string[]): readonly number[] {
  const changed: number[] = [];
  for (let i = 0; i < before.length; i += 1) {
    if (before[i] !== after[i]) changed.push(i);
  }
  return Object.freeze(changed);
}

function buildAllFrames(
  seed: string,
  operations: readonly ScrambleOperation[],
  direction: ScrambleDirection,
): readonly ScramblerFrame[] {
  const total = operations.length;
  let current: readonly string[] = Object.freeze([...seed]);
  const frames: ScramblerFrame[] = [
    Object.freeze({
      stepIndex: 0,
      operationIndex: null,
      totalOperations: total,
      operationText: `Initial seed (${direction})`,
      before: seed,
      after: seed,
      changedIndices: Object.freeze([]),
    }),
  ];

  for (let step = 0; step < total; step += 1) {
    const operationIndex = stepOperationIndex(step, total, direction);
    const op = operations[operationIndex]!;
    const next = applyInDirection(op, current, direction);
    frames.push(
      Object.freeze({
        stepIndex: step + 1,
        operationIndex,
        totalOperations: total,
        operationText: formatOperationLabel(op, direction),
        before: current.join(''),
        after: next.join(''),
        changedIndices: diffIndices(current, next),
      }),
    );
    current = next;
  }
  return Object.freeze(frames);
}

/** Bidirectional password scrambler/unscrambler for AoC 2016 Day 21. */
export class ScramblerSolver implements PuzzleSolver<ScramblerInput, string, ScramblerFrame> {
  readonly seed: string;
  readonly direction: ScrambleDirection;

  constructor(seed: string, direction: ScrambleDirection) {
    if (seed.length === 0) {
      throw new RangeError('Seed password must not be empty');
    }
    this.seed = seed;
    this.direction = direction;
  }

  parse(raw: string): ScramblerInput {
    return parseScrambleProgram(raw);
  }

  solve(input: ScramblerInput): string {
    const total = input.operations.length;
    let chars: readonly string[] = Object.freeze([...this.seed]);
    for (let step = 0; step < total; step += 1) {
      const op = input.operations[stepOperationIndex(step, total, this.direction)]!;
      chars = applyInDirection(op, chars, this.direction);
    }
    return chars.join('');
  }

  trace(input: ScramblerInput, options?: TraceOptions): readonly ScramblerFrame[] {
    const rawMaxSteps = options === undefined ? undefined : options.maxSteps;
    const maxSteps = validateMaxSteps(rawMaxSteps, DEFAULT_MAX_TRACE_STEPS);
    const allFrames = buildAllFrames(this.seed, input.operations, this.direction);
    const sampled = sampleTraceIndices(allFrames.length, maxSteps);
    return Object.freeze(sampled.map((idx) => allFrames[idx]!));
  }
}
