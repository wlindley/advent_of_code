import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { UNLIMITED_DELIVERY_POLICY } from '../../shared';
import { solver } from './index';

describe('2015 Day 20 Part 1 solver', () => {
  it('configures UNLIMITED_DELIVERY_POLICY and freezes the solver instance', () => {
    expect(solver.policy).toBe(UNLIMITED_DELIVERY_POLICY);
    expect(Object.isFrozen(solver)).toBe(true);
  });

  it('parses and solves AoC sample targets via executeSolver', () => {
    expect(executeSolver(solver, '70').answer).toBe('4');
    expect(executeSolver(solver, '120').answer).toBe('6');
    expect(executeSolver(solver, '150').answer).toBe('8');
  });

  it('produces traces with default and explicit maxSteps options', () => {
    const raw = solver.parse('150');
    const full = solver.trace(raw);
    expect(full).toHaveLength(6);
    expect(full[full.length - 1]!.houseNumber).toBe(8);
    expect(full[full.length - 1]!.reachedTarget).toBe(true);

    const bounded = solver.trace(raw, { maxSteps: 2 });
    expect(bounded).toHaveLength(2);
    expect(bounded[1]!.houseNumber).toBe(8);
  });
});
