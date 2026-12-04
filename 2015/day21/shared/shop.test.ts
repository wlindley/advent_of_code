import { describe, expect, it } from 'vitest';
import { ARMORS, enumerateLoadouts, parseBossStats, RINGS, WEAPONS } from './shop';

describe('2015 Day 21 shop and loadout enumeration', () => {
  it('defines immutable AoC 2015 Day 21 item catalog tables', () => {
    expect(WEAPONS).toHaveLength(5);
    expect(ARMORS).toHaveLength(5);
    expect(RINGS).toHaveLength(6);
    expect(Object.isFrozen(WEAPONS)).toBe(true);
    expect(Object.isFrozen(ARMORS)).toBe(true);
    expect(Object.isFrozen(RINGS)).toBe(true);
    expect(WEAPONS[0]).toEqual({ name: 'Dagger', slot: 'weapon', cost: 8, damage: 4, armor: 0 });
    expect(ARMORS[4]).toEqual({ name: 'Platemail', slot: 'armor', cost: 102, damage: 0, armor: 5 });
    expect(RINGS[5]).toEqual({ name: 'Defense +3', slot: 'ring', cost: 80, damage: 0, armor: 3 });
  });

  it('parses valid boss stats in any line order with whitespace', () => {
    expect(parseBossStats('Hit Points: 100\nDamage: 8\nArmor: 2\n')).toEqual({
      hp: 100,
      damage: 8,
      armor: 2,
    });
    expect(parseBossStats('  Armor: 0\r\nDamage: 0\r\nHit Points: 12  ')).toEqual({
      hp: 12,
      damage: 0,
      armor: 0,
    });
  });

  it('rejects empty, malformed, duplicate, missing, and out-of-range boss stat inputs', () => {
    expect(() => parseBossStats('   ')).toThrow(/empty/i);
    expect(() => parseBossStats('Hit Points: 100\nGarbage line\nArmor: 2')).toThrow(/invalid/i);
    expect(() => parseBossStats('Hit Points: 100\nHit Points: 90\nDamage: 5\nArmor: 1')).toThrow(/duplicate/i);
    expect(() => parseBossStats('Hit Points: 100\nDamage: 5')).toThrow(/missing/i);
    expect(() => parseBossStats('Hit Points: 0\nDamage: 5\nArmor: 1')).toThrow(/Hit Points/i);
    expect(() => parseBossStats('Hit Points: 10\nDamage: -1\nArmor: 1')).toThrow(/Damage/i);
    expect(() => parseBossStats('Hit Points: 10\nDamage: 5\nArmor: 1.5')).toThrow(/Armor/i);
    expect(() => parseBossStats('Speed: 10\nDamage: 5\nArmor: 1')).toThrow(/unknown/i);
  });

  it('enumerates all 660 valid loadouts and matches AoC 8 HP vs 12 HP example math', () => {
    const boss = { hp: 12, damage: 7, armor: 2 };
    const loadouts = enumerateLoadouts(boss, 8);
    expect(loadouts).toHaveLength(660);

    // Shortsword (5 dmg, cost 10) + Platemail (5 arm, cost 102) => 8 HP, 5 dmg, 5 arm
    const match = loadouts.find(
      (l) => l.weapon.name === 'Shortsword' && l.armorItem?.name === 'Platemail' && l.rings.length === 0,
    );
    expect(match).toBeDefined();
    expect(match?.cost).toBe(112);
    expect(match?.damage).toBe(5);
    expect(match?.armor).toBe(5);
    expect(match?.turnsToWin).toBe(4);
    expect(match?.turnsToLose).toBe(4);
    expect(match?.playerWins).toBe(true);
  });

  it('clamps minimum damage per hit to 1 when armor exceeds attack', () => {
    const loadouts = enumerateLoadouts({ hp: 5, damage: 1, armor: 99 }, 5);
    const daggerOnly = loadouts.find(
      (l) => l.weapon.name === 'Dagger' && l.armorItem === null && l.rings.length === 0,
    );
    expect(daggerOnly?.turnsToWin).toBe(5);
    expect(daggerOnly?.turnsToLose).toBe(5);
    expect(daggerOnly?.playerWins).toBe(true);
  });

  it('rejects non-positive or non-integer playerHp in enumerateLoadouts', () => {
    expect(() => enumerateLoadouts({ hp: 10, damage: 5, armor: 0 }, 0)).toThrow(/playerHp/i);
    expect(() => enumerateLoadouts({ hp: 10, damage: 5, armor: 0 }, 12.5)).toThrow(/playerHp/i);
  });
});
