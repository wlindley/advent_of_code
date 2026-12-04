import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { assertPositiveInt, enumerateLoadouts, parseBossStats } from './shop';
import type { CombatTurnStep, FighterStats, LoadoutEvaluation, LoadoutObjectivePolicy } from './types';

export const DEFAULT_MAX_TRACE_STEPS = 500;

export const CHEAPEST_VICTORY_POLICY: LoadoutObjectivePolicy = Object.freeze({
  mode: 'part1',
  label: 'Cheapest Victory',
  targetOutcomeWin: true,
  isBetter: (candidateCost: number, currentBestCost: number) => candidateCost < currentBestCost,
});

export const PRICIEST_DEFEAT_POLICY: LoadoutObjectivePolicy = Object.freeze({
  mode: 'part2',
  label: 'Most Expensive Defeat',
  targetOutcomeWin: false,
  isBetter: (candidateCost: number, currentBestCost: number) => candidateCost > currentBestCost,
});

export interface OptimalLoadoutResult {
  readonly optimal: LoadoutEvaluation;
  readonly allLoadouts: readonly LoadoutEvaluation[];
  readonly matchingCount: number;
}

/** Evaluates all 660 loadouts and returns the optimal loadout matching `policy`. */
export function findOptimalLoadout(
  boss: FighterStats,
  playerHp: number,
  policy: LoadoutObjectivePolicy,
): OptimalLoadoutResult {
  const allLoadouts = enumerateLoadouts(boss, playerHp);
  let optimal: LoadoutEvaluation | null = null;
  let matchingCount = 0;

  for (const loadout of allLoadouts) {
    if (loadout.playerWins !== policy.targetOutcomeWin) continue;
    matchingCount += 1;
    if (optimal === null || policy.isBetter(loadout.cost, optimal.cost)) {
      optimal = loadout;
    }
  }
  if (optimal === null) {
    throw new Error(
      `No shop loadout achieves "${policy.label}" against boss (${boss.hp} HP, ${boss.damage} DMG, ${boss.armor} ARM)`,
    );
  }
  return Object.freeze({ optimal, allLoadouts, matchingCount });
}

function buildFullCombatSteps(
  boss: FighterStats,
  playerHp: number,
  optimal: LoadoutEvaluation,
  totalLoadouts: number,
  matchingLoadouts: number,
): readonly CombatTurnStep[] {
  const playerNet = Math.max(1, optimal.damage - boss.armor);
  const bossNet = Math.max(1, boss.damage - optimal.armor);
  let pHp = playerHp;
  let bHp = boss.hp;
  let turn = 0;
  const steps: CombatTurnStep[] = [
    { stepIndex: 0, turn: 0, actor: 'start', damageDealt: 0, playerHp: pHp, bossHp: bHp, optimalLoadout: optimal, totalLoadouts, matchingLoadouts },
  ];

  while (pHp > 0) {
    turn += 1;
    bHp = Math.max(0, bHp - playerNet);
    steps.push({ stepIndex: steps.length, turn, actor: 'player', damageDealt: playerNet, playerHp: pHp, bossHp: bHp, optimalLoadout: optimal, totalLoadouts, matchingLoadouts });
    if (bHp === 0) break;
    pHp = Math.max(0, pHp - bossNet);
    steps.push({ stepIndex: steps.length, turn, actor: 'boss', damageDealt: bossNet, playerHp: pHp, bossHp: bHp, optimalLoadout: optimal, totalLoadouts, matchingLoadouts });
  }
  return steps;
}

/** Replays the turn-by-turn combat of the optimal loadout, uniformly sampled up to `maxSteps`. */
export function simulateBattleTrace(
  boss: FighterStats,
  playerHp: number,
  policy: LoadoutObjectivePolicy,
  maxSteps?: number,
): readonly CombatTurnStep[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const { optimal, allLoadouts, matchingCount } = findOptimalLoadout(boss, playerHp, policy);
  const full = buildFullCombatSteps(boss, playerHp, optimal, allLoadouts.length, matchingCount);
  const indices = sampleTraceIndices(full.length, limit);
  return Object.freeze(indices.map((idx, stepIndex) => Object.freeze({ ...full[idx]!, stepIndex })));
}

/** Shared AoC 2015 Day 21 solver parameterized by objective policy and starting player HP. */
export class RpgSimulatorSolver implements Required<PuzzleSolver<string, string, CombatTurnStep>> {
  constructor(
    readonly policy: LoadoutObjectivePolicy,
    readonly playerHp: number,
  ) {
    assertPositiveInt(playerHp, 'playerHp');
    Object.freeze(this);
  }

  /** Preserves raw input string so `solve` and `trace` validate identically. */
  parse(raw: string): string {
    return raw;
  }

  /** Computes the optimal gold cost matching the configured policy. */
  solve(input: string): string {
    const boss = parseBossStats(input);
    return String(findOptimalLoadout(boss, this.playerHp, this.policy).optimal.cost);
  }

  /** Simulates the optimal loadout's turn-by-turn combat trace. */
  trace(input: string, options?: TraceOptions): readonly CombatTurnStep[] {
    const boss = parseBossStats(input);
    return simulateBattleTrace(boss, this.playerHp, this.policy, options?.maxSteps);
  }
}
