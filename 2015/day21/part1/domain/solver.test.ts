import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2015 Day 21 Part 1 solver', () => {
  it('solves boss encounter for minimum winning gold cost and produces a valid trace', () => {
    const input = 'Hit Points: 100\nDamage: 8\nArmor: 2';
    const result = executeSolver(solver, input);
    expect(result.answer).toBe('91');
    const trace = solver.trace?.(input, { maxSteps: 50 });
    expect(trace).toBeDefined();
    expect(trace?.[0]?.actor).toBe('start');
    expect(trace?.[trace.length - 1]?.bossHp).toBe(0);
  });
});
