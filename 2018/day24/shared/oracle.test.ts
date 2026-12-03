import { describe, expect, it } from 'vitest';
import { simulateBattle } from './combat';
import type { BattleOutcome, CombatGroup } from './types';

function oracleSimulate(groups: readonly CombatGroup[], boost: number): { outcome: BattleOutcome; winningUnits: number } {
  const state = groups.map((g) => ({ ...g, units: g.units, dmg: g.attackDamage + (g.army === 'immune-system' ? boost : 0) }));
  for (;;) {
    const alive = state.filter((f) => f.units > 0);
    const immAlive = alive.some((f) => f.army === 'immune-system');
    const infAlive = alive.some((f) => f.army === 'infection');
    if (!immAlive || !infAlive) {
      return { outcome: immAlive ? 'immune-system' : 'infection', winningUnits: alive.reduce((s, f) => s + f.units, 0) };
    }
    const chosen = new Set<number>();
    const targets = new Map<number, number>();
    const order = [...alive].sort((a, b) => b.units * b.dmg - a.units * a.dmg || b.initiative - a.initiative);
    for (const atk of order) {
      let best: (typeof state)[number] | null = null;
      let bestDmg = 0;
      for (const def of alive) {
        if (def.army === atk.army || chosen.has(def.id)) continue;
        const mult = def.immunities.has(atk.attackType) ? 0 : def.weaknesses.has(atk.attackType) ? 2 : 1;
        const dmg = atk.units * atk.dmg * mult;
        if (dmg === 0) continue;
        if (
          dmg > bestDmg ||
          (dmg === bestDmg &&
            best !== null &&
            (def.units * def.dmg > best.units * best.dmg ||
              (def.units * def.dmg === best.units * best.dmg && def.initiative > best.initiative)))
        ) {
          best = def;
          bestDmg = dmg;
        }
      }
      if (best !== null) {
        chosen.add(best.id);
        targets.set(atk.id, best.id);
      }
    }
    let kills = 0;
    for (const atk of [...alive].sort((a, b) => b.initiative - a.initiative)) {
      if (atk.units <= 0) continue;
      const tid = targets.get(atk.id);
      if (tid === undefined) continue;
      const def = state.find((f) => f.id === tid)!;
      const mult = def.immunities.has(atk.attackType) ? 0 : def.weaknesses.has(atk.attackType) ? 2 : 1;
      const killed = Math.min(def.units, Math.floor((atk.units * atk.dmg * mult) / def.hitPoints));
      def.units -= killed;
      kills += killed;
    }
    if (kills === 0) return { outcome: 'stalemate', winningUnits: 0 };
  }
}

describe('combat differential oracle', () => {
  it('matches independent oracle across 30 deterministic PRNG seeds', () => {
    let seed = 0x13572468;
    const next = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed;
    };
    const types = ['fire', 'cold', 'slashing', 'radiation'];
    for (let trial = 0; trial < 30; trial += 1) {
      const groups: CombatGroup[] = [];
      for (let i = 0; i < 6; i += 1) {
        const army = i < 3 ? 'immune-system' : 'infection';
        const weak = (next() & 1) === 1 ? [types[next() % types.length]!] : [];
        const imm = (next() & 1) === 1 ? [types[next() % types.length]!].filter((t) => !weak.includes(t)) : [];
        groups.push(
          Object.freeze({
            id: i,
            army,
            groupNumber: (i % 3) + 1,
            units: 1 + (next() % 40),
            hitPoints: 5 + (next() % 80),
            attackDamage: 1 + (next() % 25),
            attackType: types[next() % types.length]!,
            initiative: i + 1,
            weaknesses: new Set(weak),
            immunities: new Set(imm),
          }),
        );
      }
      const boost = next() % 15;
      const got = simulateBattle(groups, boost);
      const expected = oracleSimulate(groups, boost);
      expect(got.outcome).toBe(expected.outcome);
      expect(got.winningUnits).toBe(expected.winningUnits);
    }
  });
});
