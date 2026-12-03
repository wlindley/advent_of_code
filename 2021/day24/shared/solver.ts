import type { PuzzleSolver, TraceOptions } from '../../../shared/core';
import { solveMonadModel } from './modelSolver';
import { type AluProgram, parseAluProgram } from './parser';
import type { ModelNumberPolicy } from './policy';
import { type MonadTraceFrame, traceMonad } from './trace';

export interface AluMonadSolver extends PuzzleSolver<AluProgram, string, MonadTraceFrame> {
  readonly policy: ModelNumberPolicy;
  trace(input: AluProgram, options?: TraceOptions): readonly MonadTraceFrame[];
}

/** Creates a Day 24 MONAD solver parameterized by digit-pair optimization policy. */
export function createMonadSolver(policy: ModelNumberPolicy): AluMonadSolver {
  return {
    policy,
    parse: parseAluProgram,
    solve: (program) => solveMonadModel(program, policy).modelNumber,
    trace: (program, options) => traceMonad(program, policy, options),
  };
}
