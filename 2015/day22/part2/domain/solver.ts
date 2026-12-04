import type { PuzzleSolver } from '../../../../shared/core';
import {
  DEFAULT_PLAYER_CONFIG,
  HARD_POLICY,
  WizardSimulatorSolver,
  type BattleTraceFrame,
  type BossStats,
} from '../../shared';

export const solver: Required<PuzzleSolver<BossStats, string, BattleTraceFrame>> =
  new WizardSimulatorSolver(HARD_POLICY, DEFAULT_PLAYER_CONFIG);
