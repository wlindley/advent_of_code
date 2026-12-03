import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART2_EXAMPLE = `Immune System:
17 units each with 5390 hit points (weak to radiation, bludgeoning) with an attack that does 4507 fire damage at initiative 2
989 units each with 1274 hit points (immune to fire; weak to bludgeoning, slashing) with an attack that does 25 slashing damage at initiative 3

Infection:
801 units each with 4706 hit points (weak to radiation) with an attack that does 116 bludgeoning damage at initiative 1
4485 units each with 2961 hit points (immune to radiation; weak to fire, cold) with an attack that does 12 slashing damage at initiative 4`;

describe('2018 Day 24 Part 2 solver', () => {
  it('solves the official Part 2 example via executeSolver', () => {
    expect(solver.mode).toBe('minimum-boost');
    expect(executeSolver(solver, PART2_EXAMPLE).answer).toBe('51');
  });

  it('produces bounded boosted combat trace frames', () => {
    const parsed = solver.parse(PART2_EXAMPLE);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames.length).toBeGreaterThan(0);
    expect(frames.length).toBeLessThanOrEqual(6);
    const last = frames[frames.length - 1]!;
    expect(last.boost).toBe(1570);
    expect(last.outcome).toBe('immune-system');
    expect(last.immuneUnits).toBe(51);
  });
});
