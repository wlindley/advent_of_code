import { describe, expect, it } from 'vitest';
import {
  computeSaturationBoost,
  findMinimumBoost,
  hasDamageableEnemies,
  simulateBattle,
} from './combat';
import { parseCombatGroups } from './parser';
import type { CombatGroup } from './types';

const EXAMPLE_INPUT = `Immune System:
17 units each with 5390 hit points (weak to radiation, bludgeoning) with an attack that does 4507 fire damage at initiative 2
989 units each with 1274 hit points (immune to fire; weak to bludgeoning, slashing) with an attack that does 25 slashing damage at initiative 3

Infection:
801 units each with 4706 hit points (weak to radiation) with an attack that does 116 bludgeoning damage at initiative 1
4485 units each with 2961 hit points (immune to radiation; weak to fire, cold) with an attack that does 12 slashing damage at initiative 4`;

function group(
  id: number,
  army: CombatGroup['army'],
  units: number,
  hitPoints: number,
  attackDamage: number,
  attackType: string,
  initiative: number,
  weaknesses: string[] = [],
  immunities: string[] = [],
): CombatGroup {
  return Object.freeze({
    id,
    army,
    groupNumber: id + 1,
    units,
    hitPoints,
    attackDamage,
    attackType,
    initiative,
    weaknesses: new Set(weaknesses),
    immunities: new Set(immunities),
  });
}

describe('Part 2 boost search & impossibility bounds', () => {
  it('solves official Part 2 example with minimum boost 1570 and 51 units', () => {
    const groups = parseCombatGroups(EXAMPLE_INPUT);
    const result = findMinimumBoost(groups);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.probes)).toBe(true);
    expect(result.boost).toBe(1570);
    expect(result.battle).toEqual({
      outcome: 'immune-system',
      rounds: 41,
      immuneUnits: 51,
      infectionUnits: 0,
      winningUnits: 51,
    });
    expect(result.probes).toHaveLength(1570);
    expect(result.probes[0]!.boost).toBe(1);
    expect(result.probes[1569]).toEqual({
      boost: 1570,
      outcome: 'immune-system',
      rounds: 41,
      remainingUnits: 51,
    });
  });

  it('handles non-monotonic boost outcomes where a higher boost stalemates after a lower boost wins', () => {
    const nonMono = [
      group(0, 'immune-system', 2, 100, 3, 'fire', 13),
      group(1, 'immune-system', 1, 100, 8, 'cold', 12),
      group(2, 'infection', 1, 18, 110, 'slashing', 10, ['cold']),
      group(3, 'infection', 1, 8, 10, 'slashing', 9, [], ['cold']),
    ];
    expect(simulateBattle(nonMono, 1).outcome).toBe('immune-system');
    expect(simulateBattle(nonMono, 2).outcome).toBe('stalemate');
    expect(simulateBattle(nonMono, 8).outcome).toBe('immune-system');
    expect(findMinimumBoost(nonMono).boost).toBe(1);
  });

  it('records stalemate probes during boost sweep before finding a win', () => {
    const withStalemate = [
      group(0, 'immune-system', 1, 10, 1, 'fire', 2),
      group(1, 'infection', 1, 3, 1, 'cold', 1),
    ];
    const result = findMinimumBoost(withStalemate);
    expect(result.boost).toBe(2);
    expect(result.probes).toEqual([
      { boost: 1, outcome: 'stalemate', rounds: 1, remainingUnits: 2 },
      { boost: 2, outcome: 'immune-system', rounds: 1, remainingUnits: 1 },
    ]);
  });

  it('throws immediately when an Infection group is immune to all Immune System attack types', () => {
    const undamageable = [
      group(0, 'immune-system', 5, 10, 5, 'fire', 1),
      group(1, 'infection', 5, 10, 5, 'cold', 2, [], ['fire']),
    ];
    expect(hasDamageableEnemies(undamageable)).toBe(false);
    expect(() => findMinimumBoost(undamageable)).toThrow(/cannot damage/i);
  });

  it('throws when damageable enemies exist yet Immune System cannot win before saturation boost', () => {
    const unwinnable = [
      group(0, 'immune-system', 1, 1, 1, 'fire', 1),
      group(1, 'infection', 1, 5, 10, 'cold', 10, ['fire']),
      group(2, 'infection', 1, 5, 10, 'cold', 9, ['fire']),
    ];
    expect(hasDamageableEnemies(unwinnable)).toBe(true);
    expect(computeSaturationBoost(unwinnable)).toBe(11);
    expect(() => findMinimumBoost(unwinnable)).toThrow(/cannot win at any boost/i);
  });
});
