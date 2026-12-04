import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_BOSS = 'Hit Points: 100\nDamage: 8\nArmor: 2';

describe('2015 Day 21 Part 2 solver', () => {
  it('finds the most expensive losing loadout for the sample boss', () => {
    const result = executeSolver(solver, SAMPLE_BOSS);
    expect(result.answer).toBe('158');
    const trace = solver.trace(SAMPLE_BOSS, { maxSteps: 6 });
    expect(trace).toHaveLength(6);
    expect(trace[trace.length - 1]!.playerHp).toBe(0);
  });

  it('rejects malformed boss stats', () => {
    expect(() => solver.solve('Hit Points: 0\nDamage: 5\nArmor: 0')).toThrow(/invalid hit points/i);
  });
});
