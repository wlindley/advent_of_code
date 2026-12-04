import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { DEFAULT_PLAYER_CONFIG, HARD_POLICY, findOptimalBattle } from '../../shared';
import { solver } from './index';

describe('2015 Day 22 Part 2 domain solver', () => {
  it('solves and traces Hard-mode wizard battles using default 50 HP / 500 mana', () => {
    const raw = 'Hit Points: 51\nDamage: 9';
    const expected = findOptimalBattle({ hitPoints: 51, damage: 9 }, DEFAULT_PLAYER_CONFIG, HARD_POLICY);
    const execution = executeSolver(solver, raw);
    expect(execution.answer).toBe(String(expected.minManaSpent));
    expect(expected.minManaSpent).toBe(1216);

    const parsed = solver.parse(raw);
    const frames = solver.trace(parsed);
    expect(frames[0]!.phase).toBe('start');
    expect(frames[frames.length - 1]!.phase).toBe('victory');
    expect(frames[frames.length - 1]!.manaSpent).toBe(1216);
  });
});
