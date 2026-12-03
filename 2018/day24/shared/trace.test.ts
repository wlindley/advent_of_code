import { describe, expect, it } from 'vitest';
import { parseCombatGroups } from './parser';
import { traceMinimumBoost, traceUnboostedBattle } from './trace';

const EXAMPLE_INPUT = `Immune System:
17 units each with 5390 hit points (weak to radiation, bludgeoning) with an attack that does 4507 fire damage at initiative 2
989 units each with 1274 hit points (immune to fire; weak to bludgeoning, slashing) with an attack that does 25 slashing damage at initiative 3

Infection:
801 units each with 4706 hit points (weak to radiation) with an attack that does 116 bludgeoning damage at initiative 1
4485 units each with 2961 hit points (immune to radiation; weak to fire, cold) with an attack that does 12 slashing damage at initiative 4`;

describe('combat trace generation', () => {
  it('traces full unboosted battle with frozen frames, snapshots, and attack logs', () => {
    const groups = parseCombatGroups(EXAMPLE_INPUT);
    const frames = traceUnboostedBattle(groups, 120);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(frames).toHaveLength(9);
    expect(frames[0]!.round).toBe(0);
    expect(frames[0]!.outcome).toBe('ongoing');
    expect(frames[0]!.groups.every((g) => g.targetId === null)).toBe(true);
    expect(Object.isFrozen(frames[0])).toBe(true);
    expect(Object.isFrozen(frames[0]!.groups[0])).toBe(true);

    const round1 = frames[1]!;
    expect(round1.attacks.length).toBeGreaterThan(0);
    expect(round1.groups.some((g) => g.targetId !== null)).toBe(true);

    const last = frames.at(-1)!;
    expect(last.step).toBe(8);
    expect(last.totalSteps).toBe(9);
    expect(last.mode).toBe('unboosted-battle');
    expect(last.round).toBe(8);
    expect(last.outcome).toBe('infection');
    expect(last.infectionUnits).toBe(5216);
    expect(last.boostProbes).toEqual([]);
  });

  it('bounds unboosted trace length via sampleTraceIndices including maxSteps=1 and rejects invalid maxSteps', () => {
    const groups = parseCombatGroups(EXAMPLE_INPUT);
    const sampled = traceUnboostedBattle(groups, 4);
    expect(sampled).toHaveLength(4);
    expect(sampled[0]!.round).toBe(0);
    expect(sampled[3]!.round).toBe(8);
    expect(sampled.every((f, idx) => f.step === idx && f.totalSteps === 4)).toBe(true);

    const single = traceUnboostedBattle(groups, 1);
    expect(single).toHaveLength(1);
    expect(single[0]!.round).toBe(8);

    expect(() => traceUnboostedBattle(groups, 0)).toThrow(RangeError);
    expect(() => traceUnboostedBattle(groups, 2.5)).toThrow(RangeError);
  });

  it('formats stalemate and immune-system win summaries in unboosted mode', () => {
    const stalemateInput = `Immune System:
1 units each with 100 hit points with an attack that does 10 fire damage at initiative 1
Infection:
1 units each with 100 hit points with an attack that does 10 cold damage at initiative 2`;
    const staleFrames = traceUnboostedBattle(parseCombatGroups(stalemateInput), 20);
    expect(staleFrames.at(-1)!.outcome).toBe('stalemate');
    expect(staleFrames.at(-1)!.summary).toMatch(/stalemate/i);

    const immuneWinInput = `Immune System:
10 units each with 100 hit points with an attack that does 10 fire damage at initiative 2
Infection:
1 units each with 10 hit points with an attack that does 1 cold damage at initiative 1`;
    const winFrames = traceUnboostedBattle(parseCombatGroups(immuneWinInput), 20);
    expect(winFrames.at(-1)!.outcome).toBe('immune-system');
    expect(winFrames.at(-1)!.summary).toMatch(/immune system wins/i);
  });

  it('traces Part 2 minimum boost battle with downsampled boost probes when > 40', () => {
    const groups = parseCombatGroups(EXAMPLE_INPUT);
    const frames = traceMinimumBoost(groups, 5);
    expect(frames).toHaveLength(5);
    expect(frames[0]!.mode).toBe('minimum-boost');
    expect(frames[0]!.boost).toBe(1570);
    expect(frames[0]!.boostProbes).toHaveLength(40);
    expect(frames[0]!.boostProbes[0]!.boost).toBe(1);
    expect(frames[0]!.boostProbes.at(-1)!.boost).toBe(1570);
    expect(frames.at(-1)!.round).toBe(41);
    expect(frames.at(-1)!.immuneUnits).toBe(51);
  });

  it('keeps all boost probes without downsampling when <= 40', () => {
    const small = parseCombatGroups(`Immune System:
1 units each with 10 hit points with an attack that does 1 fire damage at initiative 2
Infection:
1 units each with 3 hit points with an attack that does 1 cold damage at initiative 1`);
    const frames = traceMinimumBoost(small, 20);
    expect(frames[0]!.boost).toBe(2);
    expect(frames[0]!.boostProbes).toHaveLength(2);
  });
});
