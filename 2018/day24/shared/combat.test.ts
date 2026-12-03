import { describe, expect, it } from 'vitest';
import { damageMultiplier, effectivePower, potentialDamage, runCombatSimulation, simulateBattle } from './combat';
import { parseCombatGroups } from './parser';
import type { CombatGroup } from './types';

const EXAMPLE_INPUT = `Immune System:
17 units each with 5390 hit points (weak to radiation, bludgeoning) with an attack that does 4507 fire damage at initiative 2
989 units each with 1274 hit points (immune to fire; weak to bludgeoning, slashing) with an attack that does 25 slashing damage at initiative 3

Infection:
801 units each with 4706 hit points (weak to radiation) with an attack that does 116 bludgeoning damage at initiative 1
4485 units each with 2961 hit points (immune to radiation; weak to fire, cold) with an attack that does 12 slashing damage at initiative 4`;

function makeGroup(
  id: number,
  army: CombatGroup['army'],
  units: number,
  hp: number,
  dmg: number,
  type: string,
  init: number,
  weaknesses: string[] = [],
  immunities: string[] = [],
): CombatGroup {
  return Object.freeze({
    id,
    army,
    groupNumber: id + 1,
    units,
    hitPoints: hp,
    attackDamage: dmg,
    attackType: type,
    initiative: init,
    weaknesses: new Set(weaknesses),
    immunities: new Set(immunities),
  });
}

describe('combat simulation helpers & Part 1 rules', () => {
  it('computes effective power, damage multipliers, and potential damage', () => {
    const def = makeGroup(1, 'infection', 10, 50, 5, 'cold', 2, ['fire'], ['slashing']);
    expect(effectivePower(10, 5)).toBe(50);
    expect(damageMultiplier('slashing', def)).toBe(0);
    expect(damageMultiplier('fire', def)).toBe(2);
    expect(damageMultiplier('bludgeoning', def)).toBe(1);
    expect(potentialDamage(4, 10, 'fire', def)).toBe(80);
  });

  it('matches official Part 1 example (5216 units in 8 rounds)', () => {
    const groups = parseCombatGroups(EXAMPLE_INPUT);
    const result = simulateBattle(groups, 0);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result).toEqual({
      outcome: 'infection',
      rounds: 8,
      immuneUnits: 0,
      infectionUnits: 5216,
      winningUnits: 5216,
    });
  });

  it('breaks attacker and defender ties by effective power then initiative', () => {
    const groups = [
      makeGroup(0, 'immune-system', 10, 10, 10, 'fire', 2),
      makeGroup(1, 'immune-system', 10, 10, 10, 'fire', 5),
      makeGroup(2, 'infection', 10, 1000, 10, 'cold', 1),
      makeGroup(3, 'infection', 10, 1000, 10, 'cold', 4),
      makeGroup(4, 'infection', 20, 1000, 10, 'cold', 1),
    ];
    const roundTargets: Array<[number, number]> = [];
    runCombatSimulation(groups, 0, (round, _f, targets) => {
      if (round === 1) {
        for (const entry of targets) roundTargets.push(entry);
      }
    });
    expect(roundTargets).toContainEqual([1, 4]);
    expect(roundTargets).toContainEqual([0, 3]);
  });

  it('skips attacks from groups killed earlier in the round and uses live unit counts', () => {
    const groups = [
      makeGroup(0, 'immune-system', 10, 10, 5, 'fire', 10),
      makeGroup(1, 'immune-system', 10, 10, 5, 'fire', 1),
      makeGroup(2, 'infection', 2, 15, 5, 'cold', 5),
    ];
    expect(simulateBattle(groups, 0)).toEqual({
      outcome: 'immune-system',
      rounds: 1,
      immuneUnits: 20,
      infectionUnits: 0,
      winningUnits: 20,
    });

    const liveDropGroups = [
      makeGroup(0, 'immune-system', 10, 10, 5, 'fire', 5),
      makeGroup(1, 'infection', 5, 20, 10, 'cold', 10),
    ];
    const round1Kills: number[] = [];
    runCombatSimulation(liveDropGroups, 0, (round, _f, _t, log) => {
      if (round === 1) {
        for (const e of log) round1Kills.push(e.killed);
      }
    });
    expect(round1Kills).toEqual([5, 1]);
  });

  it('detects both insufficient-damage stalemates and mutual-immunity stalemates', () => {
    const weakHit = [
      makeGroup(0, 'immune-system', 1, 100, 10, 'fire', 1),
      makeGroup(1, 'infection', 1, 100, 10, 'cold', 2),
    ];
    expect(simulateBattle(weakHit, 0)).toEqual({
      outcome: 'stalemate',
      rounds: 1,
      immuneUnits: 1,
      infectionUnits: 1,
      winningUnits: 0,
    });

    const immuneStale = [
      makeGroup(0, 'immune-system', 2, 10, 10, 'fire', 1, [], ['cold']),
      makeGroup(1, 'infection', 2, 10, 10, 'cold', 2, [], ['fire']),
    ];
    expect(simulateBattle(immuneStale, 0)).toEqual({
      outcome: 'stalemate',
      rounds: 1,
      immuneUnits: 2,
      infectionUnits: 2,
      winningUnits: 0,
    });
  });

  it('rejects invalid boost or single-army group arrays', () => {
    const groups = parseCombatGroups(EXAMPLE_INPUT);
    expect(() => simulateBattle(groups, -1)).toThrow(/boost/i);
    expect(() => simulateBattle(groups, 1.5)).toThrow(/boost/i);
    expect(() => simulateBattle([groups[0]!], 0)).toThrow(/both armies/i);
  });
});
