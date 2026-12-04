import type { PuzzleSolver } from '../../../../shared/core';
import {
  DEFAULT_MAX_EXEC_STEPS,
  TuringLockSolver,
  ZERO_INIT_POLICY,
  type ExecutionTraceFrame,
  type Instruction,
} from '../../shared';

export const solver: Required<PuzzleSolver<readonly Instruction[], string, ExecutionTraceFrame>> =
  new TuringLockSolver(ZERO_INIT_POLICY, DEFAULT_MAX_EXEC_STEPS);
