import { describe, expect, it } from 'vitest';
import { applySpellCast, canCastSpell, replaySpellSequence, stepRound, tickEffects } from './rules';
import { HARD_POLICY, NORMAL_POLICY, SPELL_BY_ID } from './spells';
import type { CombatState } from './types';

function makeState(overrides: Partial<CombatState>): CombatState {
  return { playerHp: 10, mana: 250, bossHp: 14, shieldTimer: 0, poisonTimer: 0, rechargeTimer: 0, ...overrides };
}

describe('2015 Day 22 combat rules', () => {
  it('ticks active effects before decrementing timers and leaves zero timers at zero', () => {
    const ticked = tickEffects(makeState({ shieldTimer: 1, poisonTimer: 2, rechargeTimer: 1 }));
    expect(ticked.armor).toBe(7);
    expect(ticked.state).toEqual({
      playerHp: 10, mana: 351, bossHp: 11, shieldTimer: 0, poisonTimer: 1, rechargeTimer: 0,
    });
    expect(tickEffects(makeState({}))).toEqual({ armor: 0, state: makeState({}) });
  });

  it('enforces mana and active-timer legality in canCastSpell', () => {
    expect(canCastSpell(makeState({ mana: 52 }), SPELL_BY_ID['magic-missile'])).toBe(false);
    const active = makeState({ mana: 500, shieldTimer: 1, poisonTimer: 1, rechargeTimer: 1 });
    expect(canCastSpell(active, SPELL_BY_ID.shield)).toBe(false);
    expect(canCastSpell(active, SPELL_BY_ID.poison)).toBe(false);
    expect(canCastSpell(active, SPELL_BY_ID.recharge)).toBe(false);
    expect(canCastSpell(active, SPELL_BY_ID.drain)).toBe(true);

    const afterTick = tickEffects(active).state;
    expect(canCastSpell(afterTick, SPELL_BY_ID.shield)).toBe(true);
    expect(canCastSpell(afterTick, SPELL_BY_ID.poison)).toBe(true);
    expect(canCastSpell(afterTick, SPELL_BY_ID.recharge)).toBe(true);
  });

  it('applies immediate spell damage, healing, mana cost, and effect timers', () => {
    const base = makeState({ playerHp: 8, mana: 300, bossHp: 20 });
    expect(applySpellCast(base, SPELL_BY_ID.drain)).toEqual(makeState({ playerHp: 10, mana: 227, bossHp: 18 }));
    expect(applySpellCast(base, SPELL_BY_ID.shield)).toEqual(makeState({ playerHp: 8, mana: 187, bossHp: 20, shieldTimer: 6 }));
    expect(applySpellCast(base, SPELL_BY_ID.poison)).toEqual(makeState({ playerHp: 8, mana: 127, bossHp: 20, poisonTimer: 6 }));
    expect(applySpellCast(base, SPELL_BY_ID.recharge)).toEqual(makeState({ playerHp: 8, mana: 71, bossHp: 20, rechargeTimer: 5 }));
  });

  it('handles all win, loss, and continue phases in stepRound', () => {
    expect(stepRound(makeState({ bossHp: 4 }), SPELL_BY_ID['magic-missile'], 99, NORMAL_POLICY, 100))
      .toMatchObject({ kind: 'win', manaSpent: 153, winPhase: 'player-cast' });

    expect(stepRound(makeState({ playerHp: 1, bossHp: 7, poisonTimer: 2 }), SPELL_BY_ID['magic-missile'], 99, NORMAL_POLICY, 0))
      .toMatchObject({ kind: 'win', manaSpent: 53, winPhase: 'boss-effects' });

    expect(stepRound(makeState({ playerHp: 1, bossHp: 20, shieldTimer: 2 }), SPELL_BY_ID['magic-missile'], 5, NORMAL_POLICY, 0))
      .toEqual({ kind: 'loss', lossPhase: 'boss-attack' });

    expect(stepRound(makeState({ playerHp: 2, bossHp: 6 }), SPELL_BY_ID.poison, 1, HARD_POLICY, 0))
      .toEqual({ kind: 'loss', lossPhase: 'hard-drain' });

    expect(stepRound(makeState({ playerHp: 5, bossHp: 6 }), SPELL_BY_ID.poison, 1, HARD_POLICY, 0))
      .toMatchObject({ kind: 'win', manaSpent: 173, winPhase: 'next-player-effects' });

    expect(stepRound(makeState({ playerHp: 10, bossHp: 13 }), SPELL_BY_ID.poison, 8, NORMAL_POLICY, 0)).toEqual({
      kind: 'continue',
      manaSpent: 173,
      state: { playerHp: 2, mana: 77, bossHp: 7, shieldTimer: 0, poisonTimer: 4, rechargeTimer: 0 },
    });
  });

  it('replays official examples and all victory phases, and rejects invalid sequences', () => {
    const ex1 = replaySpellSequence({ hitPoints: 13, damage: 8 }, { hitPoints: 10, mana: 250 }, NORMAL_POLICY, ['poison', 'magic-missile']);
    expect(ex1.manaSpent).toBe(226);
    expect(ex1.frames.map((f) => f.phase)).toEqual(['start', 'player-turn', 'boss-turn', 'player-turn', 'boss-turn', 'victory']);

    const ex2 = replaySpellSequence(
      { hitPoints: 14, damage: 8 }, { hitPoints: 10, mana: 250 }, NORMAL_POLICY,
      ['recharge', 'shield', 'drain', 'poison', 'magic-missile'],
    );
    expect(ex2.manaSpent).toBe(641);
    expect(ex2.frames[ex2.frames.length - 1]!.phase).toBe('victory');

    const castWin = replaySpellSequence({ hitPoints: 4, damage: 8 }, { hitPoints: 10, mana: 250 }, NORMAL_POLICY, ['magic-missile']);
    expect(castWin.frames.map((f) => f.phase)).toEqual(['start', 'player-turn', 'victory']);

    const nextTurnWin = replaySpellSequence({ hitPoints: 6, damage: 1 }, { hitPoints: 10, mana: 250 }, HARD_POLICY, ['poison']);
    expect(nextTurnWin.manaSpent).toBe(173);
    expect(nextTurnWin.frames[nextTurnWin.frames.length - 1]!.phase).toBe('victory');

    expect(() => replaySpellSequence({ hitPoints: 10, damage: 1 }, { hitPoints: 10, mana: 50 }, NORMAL_POLICY, ['magic-missile'])).toThrow(/cannot cast/i);
    expect(() => replaySpellSequence({ hitPoints: 20, damage: 1 }, { hitPoints: 10, mana: 500 }, NORMAL_POLICY, ['shield', 'shield'])).toThrow(/cannot cast/i);
    expect(() => replaySpellSequence({ hitPoints: 20, damage: 1 }, { hitPoints: 10, mana: 500 }, NORMAL_POLICY, ['magic-missile'])).toThrow(/did not defeat/i);
    expect(() => replaySpellSequence({ hitPoints: 20, damage: 10 }, { hitPoints: 10, mana: 500 }, NORMAL_POLICY, ['magic-missile'])).toThrow(/boss attack/i);
    expect(() => replaySpellSequence({ hitPoints: 20, damage: 1 }, { hitPoints: 1, mana: 500 }, HARD_POLICY, ['magic-missile'])).toThrow(/hard mode/i);
    expect(() => replaySpellSequence({ hitPoints: 20, damage: 1 }, { hitPoints: 3, mana: 500 }, HARD_POLICY, ['magic-missile'])).toThrow(/hard mode/i);
  });
});
