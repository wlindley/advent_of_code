import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  effectivePower,
  findMinimumBoost,
  runCombatSimulation,
  simulateBattle,
  type FighterView,
} from './combat';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type AttackLogEntry,
  type BattleOutcome,
  type BoostProbeSummary,
  type CombatGroup,
  type CombatMode,
  type CombatTraceFrame,
  type GroupSnapshot,
} from './types';

const MAX_BOOST_PROBES = 40;

function formatSummary(
  round: number,
  boost: number,
  outcome: BattleOutcome | 'ongoing',
  immuneUnits: number,
  infectionUnits: number,
  attacks: readonly AttackLogEntry[],
): string {
  if (round === 0) return boost > 0 ? `Boost +${boost} initial deployment` : 'Initial deployment';
  if (outcome === 'immune-system') return `Immune System wins with ${immuneUnits} units`;
  if (outcome === 'infection') return `Infection wins with ${infectionUnits} units`;
  if (outcome === 'stalemate') return `Stalemate after ${round} rounds`;
  const killed = attacks.reduce((sum, entry) => sum + entry.killed, 0);
  return `Round ${round}: ${killed} units eliminated`;
}

function buildSnapshots(fighters: readonly FighterView[], targets: ReadonlyMap<number, number>): readonly GroupSnapshot[] {
  return Object.freeze(
    fighters.map((f) => {
      const target = targets.get(f.group.id);
      return Object.freeze({
        id: f.group.id,
        army: f.group.army,
        groupNumber: f.group.groupNumber,
        units: f.units,
        initialUnits: f.group.units,
        hitPoints: f.group.hitPoints,
        attackDamage: f.attackDamage,
        attackType: f.group.attackType,
        initiative: f.group.initiative,
        effectivePower: effectivePower(f.units, f.attackDamage),
        targetId: target === undefined ? null : target,
      });
    }),
  );
}

function sumArmyUnits(fighters: readonly FighterView[]): { immuneUnits: number; infectionUnits: number } {
  let immuneUnits = 0;
  let infectionUnits = 0;
  for (const f of fighters) {
    if (f.group.army === 'immune-system') immuneUnits += f.units;
    else infectionUnits += f.units;
  }
  return { immuneUnits, infectionUnits };
}

function captureCombatTrace(
  groups: readonly CombatGroup[],
  mode: CombatMode,
  boost: number,
  totalRounds: number,
  maxSteps: number,
  boostProbes: readonly BoostProbeSummary[],
): readonly CombatTraceFrame[] {
  const sampled = new Set(sampleTraceIndices(totalRounds + 1, maxSteps));
  const totalSteps = sampled.size;
  const frames: CombatTraceFrame[] = [];
  runCombatSimulation(groups, boost, (round, fighters, targets, attacks, outcome) => {
    if (!sampled.has(round)) return;
    const { immuneUnits, infectionUnits } = sumArmyUnits(fighters);
    frames.push(
      Object.freeze({
        step: frames.length,
        totalSteps,
        mode,
        round,
        boost,
        groups: buildSnapshots(fighters, targets),
        attacks,
        immuneUnits,
        infectionUnits,
        outcome,
        boostProbes,
        summary: formatSummary(round, boost, outcome, immuneUnits, infectionUnits, attacks),
      }),
    );
  });
  return Object.freeze(frames);
}

/** Traces an unboosted battle (Part 1), uniformly sampled up to `maxSteps` frames. */
export function traceUnboostedBattle(groups: readonly CombatGroup[], maxSteps: number): readonly CombatTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const summary = simulateBattle(groups, 0);
  return captureCombatTrace(groups, 'unboosted-battle', 0, summary.rounds, limit, Object.freeze([]));
}

/** Traces the winning battle at minimum boost (Part 2) alongside sampled boost-sweep probes. */
export function traceMinimumBoost(groups: readonly CombatGroup[], maxSteps: number): readonly CombatTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const result = findMinimumBoost(groups);
  const probeIndices = sampleTraceIndices(result.probes.length, MAX_BOOST_PROBES);
  const boostProbes = Object.freeze(probeIndices.map((idx) => result.probes[idx]!));
  return captureCombatTrace(groups, 'minimum-boost', result.boost, result.battle.rounds, limit, boostProbes);
}
