import { sampleTraceIndices, type TraceOptions, validateMaxSteps } from '../../../shared/core';
import {
  type AluState,
  decodeBase26Stack,
  executeAluSlice,
  INITIAL_ALU_STATE,
} from './alu';
import { solveMonadModel, type MonadSolution } from './modelSolver';
import { type DigitConstraint, MONAD_BLOCK_LENGTH, type MonadBlock } from './monad';
import type { AluProgram } from './parser';
import type { ModelNumberPolicy } from './policy';

export const DEFAULT_MAX_TRACE_STEPS = 15;

/** Immutable per-block ALU execution snapshot with dynamically derived stack and status. */
export class MonadTraceFrame {
  readonly stepIndex: number;
  readonly block: MonadBlock | null;
  readonly digit: number | null;
  readonly activeConstraint: DigitConstraint | null;
  readonly state: AluState;
  readonly solution: MonadSolution;

  constructor(
    stepIndex: number,
    block: MonadBlock | null,
    digit: number | null,
    activeConstraint: DigitConstraint | null,
    state: AluState,
    solution: MonadSolution,
  ) {
    this.stepIndex = stepIndex;
    this.block = block;
    this.digit = digit;
    this.activeConstraint = activeConstraint;
    this.state = state;
    this.solution = solution;
    Object.freeze(this);
  }

  get base26Stack(): readonly number[] {
    return decodeBase26Stack(this.state.z);
  }

  get digitsProcessed(): number {
    return this.stepIndex;
  }

  get totalBlocks(): number {
    return this.solution.structure.digitCount;
  }

  get isComplete(): boolean {
    return this.stepIndex === this.totalBlocks;
  }

  get isValidFinal(): boolean {
    return this.isComplete && this.state.z === 0;
  }
}

function buildConstraintMap(
  constraints: readonly DigitConstraint[],
): ReadonlyMap<number, DigitConstraint> {
  const map = new Map<number, DigitConstraint>();
  for (const constraint of constraints) {
    map.set(constraint.pushIndex, constraint);
    map.set(constraint.popIndex, constraint);
  }
  return map;
}

function buildFullTrace(program: AluProgram, solution: MonadSolution): readonly MonadTraceFrame[] {
  const constraintByBlock = buildConstraintMap(solution.structure.constraints);
  const frames: MonadTraceFrame[] = [
    new MonadTraceFrame(0, null, null, null, INITIAL_ALU_STATE, solution),
  ];
  let state = INITIAL_ALU_STATE;
  for (let b = 0; b < solution.structure.digitCount; b += 1) {
    const block = solution.structure.blocks[b]!;
    const digit = solution.digits[b]!;
    const start = b * MONAD_BLOCK_LENGTH;
    const slice = program.instructions.slice(start, start + MONAD_BLOCK_LENGTH);
    state = executeAluSlice(slice, [digit], state).state;
    frames.push(
      new MonadTraceFrame(b + 1, block, digit, constraintByBlock.get(block.index)!, state, solution),
    );
  }
  return frames;
}

/** Solves `program` under `policy` and traces block-by-block ALU execution, bounded by `maxSteps`. */
export function traceMonad(
  program: AluProgram,
  policy: ModelNumberPolicy,
  options?: TraceOptions,
): readonly MonadTraceFrame[] {
  const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const solution = solveMonadModel(program, policy);
  const allFrames = buildFullTrace(program, solution);
  const indices = sampleTraceIndices(allFrames.length, maxSteps);
  const sampled: MonadTraceFrame[] = [];
  for (const idx of indices) {
    sampled.push(allFrames[idx]!);
  }
  return Object.freeze(sampled);
}
