import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ElfDeliverySolver,
  LIMITED_50_DELIVERY_POLICY,
  UNLIMITED_DELIVERY_POLICY,
} from './index';

describe('ElfDeliverySolver', () => {
  it('freezes instances and delegates parse/solve for both policies', () => {
    const part1 = new ElfDeliverySolver(UNLIMITED_DELIVERY_POLICY);
    const part2 = new ElfDeliverySolver(LIMITED_50_DELIVERY_POLICY);
    expect(Object.isFrozen(part1)).toBe(true);
    expect(part1.policy).toBe(UNLIMITED_DELIVERY_POLICY);
    expect(part1.parse(' 150 ')).toBe(' 150 ');

    expect(executeSolver(part1, '150').answer).toBe('8');
    expect(executeSolver(part2, '2000').answer).toBe('72');
  });

  it('produces traces with default and bounded maxSteps while validating maxSteps', () => {
    const part1 = new ElfDeliverySolver(UNLIMITED_DELIVERY_POLICY);
    const full = part1.trace('150');
    expect(full.length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    expect(full).toHaveLength(6);
    expect(full[0]!.stepIndex).toBe(0);
    expect(full[full.length - 1]!.houseNumber).toBe(8);
    expect(full[full.length - 1]!.reachedTarget).toBe(true);

    const bounded = part1.trace('150', { maxSteps: 3 });
    expect(bounded.map((s) => s.stepIndex)).toEqual([0, 1, 2]);
    expect(bounded.map((s) => s.houseNumber)).toEqual([1, 4, 8]);
    expect(bounded[2]!.recordIndex).toBe(5);
    expect(bounded[2]!.totalRecords).toBe(6);

    expect(() => part1.trace('150', { maxSteps: 0 })).toThrow(RangeError);
    expect(() => part1.trace('bad-input')).toThrow(/positive integer/i);
  });
});
