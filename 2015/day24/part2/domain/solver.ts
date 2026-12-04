import type { PuzzleSolver } from '../../../../shared/core';
import {
  FOUR_GROUP_POLICY,
  SleighBalanceSolver,
  type BalanceTraceFrame,
} from '../../shared';

export const solver: Required<PuzzleSolver<readonly number[], string, BalanceTraceFrame>> =
  new SleighBalanceSolver(FOUR_GROUP_POLICY);
