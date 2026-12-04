import { describe, expect, it } from 'vitest';
import {
  CHEAPEST_VICTORY_POLICY,
  findOptimalLoadout,
  PRICIEST_DEFEAT_POLICY,
  RpgSimulatorSolver,
  simulateBattleTrace,
} from './combat';

describe('2015 Day 21 combat optimization and trace simulation', () => {
  const sampleBoss = { hp: 100, damage: 8, armor: 2 };

  it('finds cheapest victory for Part 1 policy and priciest defeat for Part 2 policy', () => {
    const winResult = findOptimalLoadout(sampleBoss, 100, CHEAPEST_VICTORY_POLICY);
    expect(winResult.allLoadouts).toHaveLength(660);
    expect(winResult.optimal.playerWins).toBe(true);
    expect(winResult.optimal.cost).toBe(91);
    expect(winResult.matchingCount).toBeGreaterThan(0);

    const loseResult = findOptimalLoadout(sampleBoss, 100, PRICIEST_DEFEAT_POLICY);
    expect(loseResult.optimal.playerWins).toBe(false);
    expect(loseResult.optimal.cost).toBeGreaterThan(winResult.optimal.cost);
  });

  it('replays turn-by-turn trace matching O(1) outcome for both winning and losing fights', () => {
    const winTrace = simulateBattleTrace({ hp: 12, damage: 7, armor: 2 }, 8, CHEAPEST_VICTORY_POLICY, 200);
    expect(winTrace[0]?.actor).toBe('start');
    expect(winTrace[0]?.playerHp).toBe(8);
    expect(winTrace[0]?.bossHp).toBe(12);
    const winFinal = winTrace[winTrace.length - 1]!;
    expect(winFinal.actor).toBe('player');
    expect(winFinal.bossHp).toBe(0);
    expect(winFinal.playerHp).toBeGreaterThan(0);

    const loseTrace = simulateBattleTrace(sampleBoss, 100, PRICIEST_DEFEAT_POLICY, 500);
    const loseFinal = loseTrace[loseTrace.length - 1]!;
    expect(loseFinal.actor).toBe('boss');
    expect(loseFinal.playerHp).toBe(0);
    expect(loseFinal.bossHp).toBeGreaterThan(0);
  });

  it('samples trace steps cleanly when combat exceeds maxSteps', () => {
    const full = simulateBattleTrace(sampleBoss, 100, CHEAPEST_VICTORY_POLICY, 500);
    expect(full.length).toBeGreaterThan(10);

    const sampled = simulateBattleTrace(sampleBoss, 100, CHEAPEST_VICTORY_POLICY, 5);
    expect(sampled).toHaveLength(5);
    expect(sampled[0]?.actor).toBe('start');
    expect(sampled[sampled.length - 1]?.bossHp).toBe(0);
  });

  it('throws descriptive errors when no loadout satisfies policy or inputs are invalid', () => {
    expect(() => findOptimalLoadout({ hp: 100000, damage: 100, armor: 100 }, 100, CHEAPEST_VICTORY_POLICY)).toThrow(
      /Cheapest Victory/i,
    );
    expect(() => findOptimalLoadout({ hp: 1, damage: 1, armor: 0 }, 100, PRICIEST_DEFEAT_POLICY)).toThrow(
      /Most Expensive Defeat/i,
    );
    expect(() => simulateBattleTrace(sampleBoss, 100, CHEAPEST_VICTORY_POLICY, 0)).toThrow(/maxSteps/i);
    expect(() => new RpgSimulatorSolver(CHEAPEST_VICTORY_POLICY, 0)).toThrow(/playerHp/i);
  });

  it('exposes parse, solve, and trace via RpgSimulatorSolver', () => {
    const solver = new RpgSimulatorSolver(CHEAPEST_VICTORY_POLICY, 100);
    expect(Object.isFrozen(solver)).toBe(true);
    const raw = 'Hit Points: 100\nDamage: 8\nArmor: 2';
    expect(solver.parse(raw)).toBe(raw);
    expect(solver.solve(raw)).toBe('91');
    const trace = solver.trace(raw);
    expect(trace[trace.length - 1]?.bossHp).toBe(0);
  });
});
