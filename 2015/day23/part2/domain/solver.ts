import type { PuzzleSolver } from '../../../../shared/core';
import {
  DEFAULT_MAX_EXEC_STEPS,
  ONE_INIT_POLICY,
  TuringLockSolver,
  type ExecutionTraceFrame,
  type Instruction,
} from '../../shared';

export const solver: Required<PuzzleSolver<readonly Instruction[], string, ExecutionTraceFrame>> =
  new TuringLockSolver(ONE_INIT_POLICY, DEFAULT_MAX_EXEC_STEPS);
