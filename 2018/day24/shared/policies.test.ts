import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ImmuneSystemSolver,
  MINIMUM_BOOST_POLICY,
  UNBOOSTED_BATTLE_POLICY,
} from './index';

const EXAMPLE_INPUT = `Immune System:
17 units each with 5390 hit points (weak to radiation, bludgeoning) with an attack that does 4507 fire damage at initiative 2
989 units each with 1274 hit points (immune to fire; weak to bludgeoning, slashing) with an attack that does 25 slashing damage at initiative 3

Infection:
801 units each with 4706 hit points (weak to radiation) with an attack that does 116 bludgeoning damage at initiative 1
4485 units each with 2961 hit points (immune to radiation; weak to fire, cold) with an attack that does 12 slashing damage at initiative 4`;

describe('ImmuneSystemSolver & combat policies', () => {
  it('solves and traces Part 1 via UNBOOSTED_BATTLE_POLICY', () => {
    const solver = new ImmuneSystemSolver(UNBOOSTED_BATTLE_POLICY);
    expect(solver.mode).toBe('unboosted-battle');
    expect(solver.policyLabel).toBe('Unboosted Combat');

    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('5216');

    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.trace(parsed)).toHaveLength(9);
    expect(solver.trace(parsed, {})).toHaveLength(9);
    expect(solver.trace(parsed, { maxSteps: 3 })).toHaveLength(3);
  });

  it('solves and traces Part 2 via MINIMUM_BOOST_POLICY', () => {
    const solver = new ImmuneSystemSolver(MINIMUM_BOOST_POLICY);
    expect(solver.mode).toBe('minimum-boost');
    expect(solver.policyLabel).toBe('Minimum Winning Boost');

    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('51');

    const parsed = solver.parse(EXAMPLE_INPUT);
    const full = solver.trace(parsed);
    expect(full.length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    expect(full.at(-1)!.immuneUnits).toBe(51);
    expect(solver.trace(parsed, { maxSteps: 4 })).toHaveLength(4);
  });
});
