import { MinHeap, sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { canCastSpell, replaySpellSequence, stepRound } from './rules';
import { SPELLS, parseBossStats, validatePlayerConfig } from './spells';
import type {
  BattleTraceFrame, BossStats, CombatState, DifficultyPolicy, OptimalBattleResult, PlayerConfig, SpellId,
} from './types';

export const DEFAULT_MAX_TRACE_STEPS = 500;

interface SearchNode {
  readonly won: boolean;
  readonly manaSpent: number;
  readonly state: CombatState;
  readonly key: string;
  readonly parent: SearchNode | null;
  readonly spell: SpellId | null;
}

/** Returns a canonical deduplication key for a combat state at player-cast decision time. */
export function stateKey(s: CombatState): string {
  return `${s.playerHp}|${s.mana}|${s.bossHp}|${s.shieldTimer}|${s.poisonTimer}|${s.rechargeTimer}`;
}

function reconstructSpells(goal: SearchNode): readonly SpellId[] {
  const sequence: SpellId[] = [];
  let cursor: SearchNode | null = goal;
  while (cursor !== null) {
    if (cursor.spell !== null) sequence.push(cursor.spell);
    cursor = cursor.parent;
  }
  sequence.reverse();
  return Object.freeze(sequence);
}

function expandSearchNode(
  node: SearchNode, bossDamage: number, policy: DifficultyPolicy, settled: ReadonlySet<string>, heap: MinHeap<SearchNode>,
): void {
  for (const spell of SPELLS) {
    if (!canCastSpell(node.state, spell)) continue;
    const outcome = stepRound(node.state, spell, bossDamage, policy, node.manaSpent);
    if (outcome.kind === 'win') {
      heap.push({ won: true, manaSpent: outcome.manaSpent, state: outcome.state, key: '', parent: node, spell: spell.id });
    } else if (outcome.kind === 'continue') {
      const nextKey = stateKey(outcome.state);
      if (!settled.has(nextKey)) {
        heap.push({ won: false, manaSpent: outcome.manaSpent, state: outcome.state, key: nextKey, parent: node, spell: spell.id });
      }
    }
  }
}

/** Runs Dijkstra over combat states to find the minimum-mana winning spell sequence. */
export function findOptimalBattle(boss: BossStats, player: PlayerConfig, policy: DifficultyPolicy): OptimalBattleResult {
  validatePlayerConfig(player);
  const startHp = player.hitPoints - policy.playerTurnStartHpLoss;
  if (startHp <= 0) throw new Error('No winning spell sequence exists.');

  const startState: CombatState = Object.freeze({
    playerHp: startHp, mana: player.mana, bossHp: boss.hitPoints, shieldTimer: 0, poisonTimer: 0, rechargeTimer: 0,
  });
  const heap = new MinHeap<SearchNode>((a, b) => a.manaSpent - b.manaSpent);
  heap.push({ won: false, manaSpent: 0, state: startState, key: stateKey(startState), parent: null, spell: null });
  const settled = new Set<string>();
  let statesExplored = 0;

  while (!heap.isEmpty) {
    const node = heap.pop()!;
    if (node.won) {
      return Object.freeze({ minManaSpent: node.manaSpent, spellSequence: reconstructSpells(node), statesExplored, boss });
    }
    if (settled.has(node.key)) continue;
    settled.add(node.key);
    statesExplored += 1;
    expandSearchNode(node, boss.damage, policy, settled, heap);
  }
  throw new Error('No winning spell sequence exists.');
}

function sampleFrames(frames: readonly BattleTraceFrame[], maxSteps: number): readonly BattleTraceFrame[] {
  const indices = sampleTraceIndices(frames.length, maxSteps);
  return Object.freeze(indices.map((idx, step) => Object.freeze({ ...frames[idx]!, step })));
}

/** Solves and replays an optimal wizard battle, capping emitted frames to `maxSteps`. */
export function simulateWizardTrace(
  rawInput: string, policy: DifficultyPolicy, player: PlayerConfig, maxSteps: number,
): { readonly result: OptimalBattleResult; readonly frames: readonly BattleTraceFrame[]; readonly totalFrames: number } {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const boss = parseBossStats(rawInput);
  const result = findOptimalBattle(boss, player, policy);
  const replay = replaySpellSequence(boss, player, policy, result.spellSequence);
  return Object.freeze({ result, frames: sampleFrames(replay.frames, limit), totalFrames: replay.frames.length });
}

/** Shared AoC 2015 Day 22 solver parameterized by difficulty policy and player config. */
export class WizardSimulatorSolver implements Required<PuzzleSolver<BossStats, string, BattleTraceFrame>> {
  constructor(readonly policy: DifficultyPolicy, readonly playerConfig: PlayerConfig) {
    validatePlayerConfig(playerConfig);
    Object.freeze(this);
  }

  /** Parses boss stats from raw puzzle input. */
  parse(raw: string): BossStats {
    return parseBossStats(raw);
  }

  /** Computes the minimum mana required to defeat the boss under `policy`. */
  solve(input: BossStats): string {
    return String(findOptimalBattle(input, this.playerConfig, this.policy).minManaSpent);
  }

  /** Replays the optimal battle trace sampled up to `options.maxSteps`. */
  trace(input: BossStats, options?: TraceOptions): readonly BattleTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const result = findOptimalBattle(input, this.playerConfig, this.policy);
    const replay = replaySpellSequence(input, this.playerConfig, this.policy, result.spellSequence);
    return sampleFrames(replay.frames, limit);
  }
}
