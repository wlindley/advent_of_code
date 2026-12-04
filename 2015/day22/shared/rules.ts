import { POISON_DAMAGE, RECHARGE_MANA, SHIELD_ARMOR, SPELL_BY_ID, validatePlayerConfig } from './spells';
import type {
  BattlePhase,
  BattleTraceFrame,
  BossStats,
  CombatState,
  DifficultyPolicy,
  PlayerConfig,
  RoundOutcome,
  SpellId,
  SpellSpec,
} from './types';

/** Applies active Shield, Poison, and Recharge effects before decrementing timers. */
export function tickEffects(state: CombatState): { readonly armor: number; readonly state: CombatState } {
  const armor = state.shieldTimer > 0 ? SHIELD_ARMOR : 0;
  return Object.freeze({
    armor,
    state: Object.freeze({
      playerHp: state.playerHp,
      mana: state.mana + (state.rechargeTimer > 0 ? RECHARGE_MANA : 0),
      bossHp: state.bossHp - (state.poisonTimer > 0 ? POISON_DAMAGE : 0),
      shieldTimer: state.shieldTimer > 0 ? state.shieldTimer - 1 : 0,
      poisonTimer: state.poisonTimer > 0 ? state.poisonTimer - 1 : 0,
      rechargeTimer: state.rechargeTimer > 0 ? state.rechargeTimer - 1 : 0,
    }),
  });
}

/** Checks whether `spell` is affordable and its effect timer is inactive. */
export function canCastSpell(state: CombatState, spell: SpellSpec): boolean {
  if (state.mana < spell.cost) return false;
  if (spell.shieldDuration > 0 && state.shieldTimer > 0) return false;
  if (spell.poisonDuration > 0 && state.poisonTimer > 0) return false;
  return !(spell.rechargeDuration > 0 && state.rechargeTimer > 0);
}

/** Applies immediate spell cast cost, damage, healing, and effect activation. */
export function applySpellCast(state: CombatState, spell: SpellSpec): CombatState {
  return Object.freeze({
    playerHp: state.playerHp + spell.heal,
    mana: state.mana - spell.cost,
    bossHp: state.bossHp - spell.damage,
    shieldTimer: spell.shieldDuration > 0 ? spell.shieldDuration : state.shieldTimer,
    poisonTimer: spell.poisonDuration > 0 ? spell.poisonDuration : state.poisonTimer,
    rechargeTimer: spell.rechargeDuration > 0 ? spell.rechargeDuration : state.rechargeTimer,
  });
}

/** Advances one full player-cast + boss-turn + next-player-opening round. */
export function stepRound(
  state: CombatState,
  spell: SpellSpec,
  bossDamage: number,
  policy: DifficultyPolicy,
  manaSpent: number,
): RoundOutcome {
  const afterCast = applySpellCast(state, spell);
  const nextManaSpent = manaSpent + spell.cost;
  if (afterCast.bossHp <= 0) return Object.freeze({ kind: 'win', manaSpent: nextManaSpent, state: afterCast, winPhase: 'player-cast' });
  const bossTick = tickEffects(afterCast);
  if (bossTick.state.bossHp <= 0) return Object.freeze({ kind: 'win', manaSpent: nextManaSpent, state: bossTick.state, winPhase: 'boss-effects' });
  const afterHitHp = bossTick.state.playerHp - Math.max(1, bossDamage - bossTick.armor);
  if (afterHitHp <= 0) return Object.freeze({ kind: 'loss', lossPhase: 'boss-attack' });
  const openingHp = afterHitHp - policy.playerTurnStartHpLoss;
  if (openingHp <= 0) return Object.freeze({ kind: 'loss', lossPhase: 'hard-drain' });
  const playerTick = tickEffects(Object.freeze({ ...bossTick.state, playerHp: openingHp }));
  if (playerTick.state.bossHp <= 0) return Object.freeze({ kind: 'win', manaSpent: nextManaSpent, state: playerTick.state, winPhase: 'next-player-effects' });
  return Object.freeze({ kind: 'continue', manaSpent: nextManaSpent, state: playerTick.state });
}

function describeEffectEvents(before: CombatState, armor: number): string[] {
  const events: string[] = [];
  if (armor > 0) events.push(`Shield provides ${armor} armor.`);
  if (before.poisonTimer > 0) events.push(`Poison deals ${POISON_DAMAGE} damage.`);
  if (before.rechargeTimer > 0) events.push(`Recharge restores ${RECHARGE_MANA} mana.`);
  return events;
}

function pushFrame(
  frames: BattleTraceFrame[], turn: number, phase: BattlePhase, spellCast: SpellId | null,
  armor: number, manaSpent: number, state: CombatState, events: readonly string[],
): void {
  frames.push(Object.freeze({ step: frames.length, turn, phase, spellCast, armor, manaSpent, state, events: Object.freeze(events) }));
}

function applyTurnOpening(state: CombatState, policy: DifficultyPolicy) {
  const openingHp = state.playerHp - policy.playerTurnStartHpLoss;
  const events: string[] = [];
  if (policy.playerTurnStartHpLoss > 0) events.push(`Hard mode drains ${policy.playerTurnStartHpLoss} HP.`);
  if (openingHp <= 0) throw new Error('Player defeated by hard mode drain.');
  const withDrain = Object.freeze({ ...state, playerHp: openingHp });
  const ticked = tickEffects(withDrain);
  events.push(...describeEffectEvents(withDrain, ticked.armor));
  return { armor: ticked.armor, state: ticked.state, events };
}

function finishVictory(frames: BattleTraceFrame[], turn: number, spellCast: SpellId | null, armor: number, manaSpent: number, state: CombatState) {
  pushFrame(frames, turn, 'victory', spellCast, armor, manaSpent, state, ['Boss defeated!']);
  return Object.freeze({ manaSpent, frames: Object.freeze(frames) });
}

/** Independently replays and validates a spell sequence, emitting rich trace frames. */
export function replaySpellSequence(
  boss: BossStats, player: PlayerConfig, policy: DifficultyPolicy, spellIds: readonly SpellId[],
): { readonly manaSpent: number; readonly frames: readonly BattleTraceFrame[] } {
  validatePlayerConfig(player);
  const initial: CombatState = Object.freeze({
    playerHp: player.hitPoints, mana: player.mana, bossHp: boss.hitPoints, shieldTimer: 0, poisonTimer: 0, rechargeTimer: 0,
  });
  const frames: BattleTraceFrame[] = [];
  pushFrame(frames, 0, 'start', null, 0, 0, initial, [`Battle start (${policy.label})`]);
  let opening = applyTurnOpening(initial, policy);
  let manaSpent = 0;

  for (let i = 0; i < spellIds.length; i += 1) {
    const turn = i + 1;
    const spell = SPELL_BY_ID[spellIds[i]!];
    if (!canCastSpell(opening.state, spell)) throw new Error(`Cannot cast ${spell.name} on turn ${turn}.`);
    const afterCast = applySpellCast(opening.state, spell);
    manaSpent += spell.cost;
    pushFrame(frames, turn, 'player-turn', spell.id, opening.armor, manaSpent, afterCast, [...opening.events, `Cast ${spell.name} (${spell.cost} mana).`]);
    if (afterCast.bossHp <= 0) return finishVictory(frames, turn, spell.id, opening.armor, manaSpent, afterCast);

    const bossTick = tickEffects(afterCast);
    const bossEvents = describeEffectEvents(afterCast, bossTick.armor);
    if (bossTick.state.bossHp <= 0) {
      pushFrame(frames, turn, 'boss-turn', null, bossTick.armor, manaSpent, bossTick.state, bossEvents);
      return finishVictory(frames, turn, null, bossTick.armor, manaSpent, bossTick.state);
    }
    const hitDmg = Math.max(1, boss.damage - bossTick.armor);
    const afterBoss = Object.freeze({ ...bossTick.state, playerHp: bossTick.state.playerHp - hitDmg });
    pushFrame(frames, turn, 'boss-turn', null, bossTick.armor, manaSpent, afterBoss, [...bossEvents, `Boss attacks for ${hitDmg} damage.`]);
    if (afterBoss.playerHp <= 0) throw new Error('Player defeated by boss attack.');

    opening = applyTurnOpening(afterBoss, policy);
    if (opening.state.bossHp <= 0) {
      pushFrame(frames, turn + 1, 'player-turn', null, opening.armor, manaSpent, opening.state, opening.events);
      return finishVictory(frames, turn + 1, null, opening.armor, manaSpent, opening.state);
    }
  }
  throw new Error('Spell sequence did not defeat the boss.');
}
