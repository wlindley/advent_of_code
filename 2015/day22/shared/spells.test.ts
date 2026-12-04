import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PLAYER_CONFIG,
  HARD_POLICY,
  NORMAL_POLICY,
  POISON_DAMAGE,
  RECHARGE_MANA,
  SHIELD_ARMOR,
  SPELL_BY_ID,
  SPELLS,
  parseBossStats,
  validatePlayerConfig,
} from './spells';

describe('2015 Day 22 spells and parsing', () => {
  it('defines frozen spell catalog, constants, and difficulty policies', () => {
    expect(SHIELD_ARMOR).toBe(7);
    expect(POISON_DAMAGE).toBe(3);
    expect(RECHARGE_MANA).toBe(101);
    expect(DEFAULT_PLAYER_CONFIG).toEqual({ hitPoints: 50, mana: 500 });
    expect(Object.isFrozen(DEFAULT_PLAYER_CONFIG)).toBe(true);
    expect(SPELLS).toHaveLength(5);
    expect(Object.isFrozen(SPELLS)).toBe(true);
    expect(Object.isFrozen(SPELL_BY_ID)).toBe(true);
    expect(SPELL_BY_ID['magic-missile']).toMatchObject({ cost: 53, damage: 4, heal: 0 });
    expect(SPELL_BY_ID.drain).toMatchObject({ cost: 73, damage: 2, heal: 2 });
    expect(SPELL_BY_ID.shield).toMatchObject({ cost: 113, shieldDuration: 6 });
    expect(SPELL_BY_ID.poison).toMatchObject({ cost: 173, poisonDuration: 6 });
    expect(SPELL_BY_ID.recharge).toMatchObject({ cost: 229, rechargeDuration: 5 });
    expect(NORMAL_POLICY).toEqual({ mode: 'normal', label: 'Normal', playerTurnStartHpLoss: 0 });
    expect(HARD_POLICY).toEqual({
      mode: 'hard',
      label: 'Hard (-1 HP / player turn)',
      playerTurnStartHpLoss: 1,
    });
  });

  it('parses valid boss stats across LF, CRLF, whitespace, and key order', () => {
    expect(parseBossStats('Hit Points: 13\nDamage: 8')).toEqual({ hitPoints: 13, damage: 8 });
    expect(parseBossStats('  Damage: 9 \r\n\r\n  Hit Points: 51  \r\n')).toEqual({
      hitPoints: 51,
      damage: 9,
    });
    expect(Object.isFrozen(parseBossStats('Hit Points: 14\nDamage: 8'))).toBe(true);
  });

  it('rejects malformed, missing, duplicate, unknown, or non-positive boss stats', () => {
    expect(() => parseBossStats('')).toThrow(/empty/i);
    expect(() => parseBossStats('   \r\n  ')).toThrow(/empty/i);
    expect(() => parseBossStats('Hit Points: 13')).toThrow(/Damage/);
    expect(() => parseBossStats('Damage: 8')).toThrow(/Hit Points/);
    expect(() => parseBossStats('Hit Points: 13\nHit Points: 14\nDamage: 8')).toThrow(/duplicate/i);
    expect(() => parseBossStats('Hit Points: 13\nDamage: 8\nDamage: 9')).toThrow(/duplicate/i);
    expect(() => parseBossStats('Hit Points: 13\nDamage: 8\nArmor: 2')).toThrow(/unexpected/i);
    expect(() => parseBossStats('Hit Points: 0\nDamage: 8')).toThrow(/positive integer/i);
    expect(() => parseBossStats('Hit Points: 13\nDamage: -1')).toThrow(/positive integer/i);
    expect(() => parseBossStats('Hit Points: 13.5\nDamage: 8')).toThrow(/positive integer/i);
    expect(() => parseBossStats('Hit Points: abc\nDamage: 8')).toThrow(/positive integer/i);
  });

  it('validates player hitPoints and mana bounds', () => {
    expect(() => validatePlayerConfig({ hitPoints: 10, mana: 0 })).not.toThrow();
    expect(() => validatePlayerConfig({ hitPoints: 0, mana: 250 })).toThrow(/hitPoints/);
    expect(() => validatePlayerConfig({ hitPoints: -5, mana: 250 })).toThrow(/hitPoints/);
    expect(() => validatePlayerConfig({ hitPoints: 10.5, mana: 250 })).toThrow(/hitPoints/);
    expect(() => validatePlayerConfig({ hitPoints: 10, mana: -1 })).toThrow(/mana/);
    expect(() => validatePlayerConfig({ hitPoints: 10, mana: 25.5 })).toThrow(/mana/);
  });
});
