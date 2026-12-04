import type { BossStats, DifficultyPolicy, PlayerConfig, SpellId, SpellSpec } from './types';

export const SHIELD_ARMOR = 7;
export const POISON_DAMAGE = 3;
export const RECHARGE_MANA = 101;
export const DEFAULT_PLAYER_CONFIG: PlayerConfig = Object.freeze({ hitPoints: 50, mana: 500 });

export const SPELLS: readonly SpellSpec[] = Object.freeze([
  Object.freeze({ id: 'magic-missile', name: 'Magic Missile', cost: 53, damage: 4, heal: 0, shieldDuration: 0, poisonDuration: 0, rechargeDuration: 0 }),
  Object.freeze({ id: 'drain', name: 'Drain', cost: 73, damage: 2, heal: 2, shieldDuration: 0, poisonDuration: 0, rechargeDuration: 0 }),
  Object.freeze({ id: 'shield', name: 'Shield', cost: 113, damage: 0, heal: 0, shieldDuration: 6, poisonDuration: 0, rechargeDuration: 0 }),
  Object.freeze({ id: 'poison', name: 'Poison', cost: 173, damage: 0, heal: 0, shieldDuration: 0, poisonDuration: 6, rechargeDuration: 0 }),
  Object.freeze({ id: 'recharge', name: 'Recharge', cost: 229, damage: 0, heal: 0, shieldDuration: 0, poisonDuration: 0, rechargeDuration: 5 }),
]);

export const SPELL_BY_ID: Readonly<Record<SpellId, SpellSpec>> = Object.freeze({
  'magic-missile': SPELLS[0]!,
  drain: SPELLS[1]!,
  shield: SPELLS[2]!,
  poison: SPELLS[3]!,
  recharge: SPELLS[4]!,
});

export const NORMAL_POLICY: DifficultyPolicy = Object.freeze({
  mode: 'normal',
  label: 'Normal',
  playerTurnStartHpLoss: 0,
});

export const HARD_POLICY: DifficultyPolicy = Object.freeze({
  mode: 'hard',
  label: 'Hard (-1 HP / player turn)',
  playerTurnStartHpLoss: 1,
});

function parsePositiveInt(rawValue: string, fieldName: string): number {
  const num = Number(rawValue);
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error(`${fieldName} must be a positive integer, got "${rawValue}".`);
  }
  return num;
}

/** Parses strict `Hit Points: N` / `Damage: D` boss stats from puzzle input. */
export function parseBossStats(raw: string): BossStats {
  const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
  if (lines.length === 0) throw new Error('Boss stats input cannot be empty.');

  let hitPoints: number | null = null;
  let damage: number | null = null;
  for (const line of lines) {
    const match = /^(Hit Points|Damage):\s*(.+)$/.exec(line);
    if (match === null) throw new Error(`Unexpected boss stat line: "${line}".`);
    const key = match[1]!;
    const value = parsePositiveInt(match[2]!, key);
    if (key === 'Hit Points') {
      if (hitPoints !== null) throw new Error('Duplicate Hit Points in boss stats.');
      hitPoints = value;
    } else {
      if (damage !== null) throw new Error('Duplicate Damage in boss stats.');
      damage = value;
    }
  }
  if (hitPoints === null) throw new Error('Missing Hit Points in boss stats.');
  if (damage === null) throw new Error('Missing Damage in boss stats.');
  return Object.freeze({ hitPoints, damage });
}

/** Validates player starting hitPoints (> 0 integer) and mana (>= 0 integer). */
export function validatePlayerConfig(config: PlayerConfig): void {
  if (!Number.isInteger(config.hitPoints) || config.hitPoints <= 0) {
    throw new RangeError(`player hitPoints must be a positive integer, got ${config.hitPoints}.`);
  }
  if (!Number.isInteger(config.mana) || config.mana < 0) {
    throw new RangeError(`player mana must be a non-negative integer, got ${config.mana}.`);
  }
}
