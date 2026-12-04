import type { PuzzleSolver } from '../../../../shared/core';
import {
  SleighBalanceSolver,
  THREE_GROUP_POLICY,
  type BalanceTraceFrame,
} from '../../shared';

export const solver: Required<PuzzleSolver<readonly number[], string, BalanceTraceFrame>> =
  new SleighBalanceSolver(THREE_GROUP_POLICY);
