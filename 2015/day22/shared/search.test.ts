import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { canCastSpell, replaySpellSequence, stepRound } from './rules';
import {
  DEFAULT_MAX_TRACE_STEPS,
  WizardSimulatorSolver,
  findOptimalBattle,
  simulateWizardTrace,
  stateKey,
} from './search';
import { DEFAULT_PLAYER_CONFIG, HARD_POLICY, NORMAL_POLICY, SPELLS } from './spells';
import type { BossStats, CombatState, DifficultyPolicy, PlayerConfig } from './types';

function oracleMinMana(boss: BossStats, player: PlayerConfig, policy: DifficultyPolicy): number | null {
  const startHp = player.hitPoints - policy.playerTurnStartHpLoss;
  if (startHp <= 0) return null;
  const startState: CombatState = {
    playerHp: startHp,
    mana: player.mana,
    bossHp: boss.hitPoints,
    shieldTimer: 0,
    poisonTimer: 0,
    rechargeTimer: 0,
  };
  let best = Infinity;
  const seenBestMana = new Map<string, number>();

  function dfs(state: CombatState, manaSpent: number): void {
    if (manaSpent >= best) return;
    const key = stateKey(state);
    const prev = seenBestMana.get(key);
    if (prev !== undefined && prev <= manaSpent) return;
    seenBestMana.set(key, manaSpent);

    for (const spell of SPELLS) {
      if (!canCastSpell(state, spell)) continue;
      if (manaSpent + spell.cost >= best) continue;
      const outcome = stepRound(state, spell, boss.damage, policy, manaSpent);
      if (outcome.kind === 'win') {
        if (outcome.manaSpent < best) best = outcome.manaSpent;
      } else if (outcome.kind === 'continue') {
        dfs(outcome.state, outcome.manaSpent);
      }
    }
  }

  dfs(startState, 0);
  return Number.isFinite(best) ? best : null;
}

describe('2015 Day 22 Dijkstra optimal search & solver', () => {
  it('solves both official examples and verifies them with replaySpellSequence', () => {
    const ex1 = findOptimalBattle(
      { hitPoints: 13, damage: 8 },
      { hitPoints: 10, mana: 250 },
      NORMAL_POLICY,
    );
    expect(ex1.minManaSpent).toBe(226);
    expect(ex1.spellSequence).toEqual(['poison', 'magic-missile']);
    expect(ex1.statesExplored).toBeGreaterThan(0);
    expect(
      replaySpellSequence({ hitPoints: 13, damage: 8 }, { hitPoints: 10, mana: 250 }, NORMAL_POLICY, ex1.spellSequence)
        .manaSpent,
    ).toBe(226);

    const ex2 = findOptimalBattle(
      { hitPoints: 14, damage: 8 },
      { hitPoints: 10, mana: 250 },
      NORMAL_POLICY,
    );
    expect(ex2.minManaSpent).toBe(641);
    expect(ex2.spellSequence).toEqual(['recharge', 'shield', 'drain', 'poison', 'magic-missile']);
    expect(
      replaySpellSequence({ hitPoints: 14, damage: 8 }, { hitPoints: 10, mana: 250 }, NORMAL_POLICY, ex2.spellSequence)
        .manaSpent,
    ).toBe(641);
  });

  it('matches independent DFS oracle across diverse Normal & Hard matchups', () => {
    const cases: readonly { readonly boss: BossStats; readonly player: PlayerConfig; readonly policy: DifficultyPolicy }[] = [
      { boss: { hitPoints: 6, damage: 1 }, player: { hitPoints: 10, mana: 173 }, policy: NORMAL_POLICY },
      { boss: { hitPoints: 6, damage: 1 }, player: { hitPoints: 10, mana: 173 }, policy: HARD_POLICY },
      { boss: { hitPoints: 4, damage: 3 }, player: { hitPoints: 2, mana: 200 }, policy: NORMAL_POLICY },
      { boss: { hitPoints: 10, damage: 4 }, player: { hitPoints: 6, mana: 300 }, policy: NORMAL_POLICY },
      { boss: { hitPoints: 10, damage: 4 }, player: { hitPoints: 7, mana: 300 }, policy: HARD_POLICY },
      { boss: { hitPoints: 12, damage: 7 }, player: { hitPoints: 10, mana: 250 }, policy: NORMAL_POLICY },
      { boss: { hitPoints: 12, damage: 7 }, player: { hitPoints: 12, mana: 250 }, policy: HARD_POLICY },
      { boss: { hitPoints: 15, damage: 8 }, player: { hitPoints: 14, mana: 300 }, policy: NORMAL_POLICY },
      { boss: { hitPoints: 4, damage: 1 }, player: { hitPoints: 1, mana: 500 }, policy: HARD_POLICY },
      { boss: { hitPoints: 4, damage: 1 }, player: { hitPoints: 50, mana: 52 }, policy: NORMAL_POLICY },
    ];

    for (const c of cases) {
      const expected = oracleMinMana(c.boss, c.player, c.policy);
      if (expected === null) {
        expect(() => findOptimalBattle(c.boss, c.player, c.policy)).toThrow(/no winning/i);
      } else {
        const actual = findOptimalBattle(c.boss, c.player, c.policy);
        expect(actual.minManaSpent).toBe(expected);
        expect(replaySpellSequence(c.boss, c.player, c.policy, actual.spellSequence).manaSpent).toBe(expected);
      }
    }
  });

  it('produces sampled traces and executes cleanly via WizardSimulatorSolver', () => {
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(500);
    const traceFull = simulateWizardTrace('Hit Points: 14\nDamage: 8', NORMAL_POLICY, { hitPoints: 10, mana: 250 }, 500);
    expect(traceFull.result.minManaSpent).toBe(641);
    expect(traceFull.frames.length).toBe(traceFull.totalFrames);

    const traceCapped = simulateWizardTrace('Hit Points: 14\nDamage: 8', NORMAL_POLICY, { hitPoints: 10, mana: 250 }, 3);
    expect(traceCapped.frames).toHaveLength(3);
    expect(traceCapped.frames.map((f) => f.step)).toEqual([0, 1, 2]);
    expect(traceCapped.frames[2]!.phase).toBe('victory');

    expect(() => simulateWizardTrace('Hit Points: 13\nDamage: 8', NORMAL_POLICY, DEFAULT_PLAYER_CONFIG, 0)).toThrow(
      RangeError,
    );

    const solver = new WizardSimulatorSolver(NORMAL_POLICY, DEFAULT_PLAYER_CONFIG);
    const exec = executeSolver(solver, 'Hit Points: 51\nDamage: 9');
    expect(Number(exec.answer)).toBeGreaterThan(0);
    const boss = solver.parse('Hit Points: 51\nDamage: 9');
    const frames = solver.trace(boss, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(solver.trace(boss).length).toBeGreaterThan(4);
  });
});
