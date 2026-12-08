import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { REVERSE_SLICE_RULE } from './extension';
import {
  createWindowPolicy,
  DEFAULT_MAX_TRACE_STEPS,
  PART1_PASSWORD_POLICY,
  WordPassSolver,
} from './solver';
import type { WordPassSpec } from './types';

const EXAMPLE_INPUT = [
  'Seed: abcde',
  'Password start: 60',
  'Password length: 8',
].join('\n');

describe('2026 day08 shared WordPassSolver', () => {
  it('solves the official example with PART1_PASSWORD_POLICY to dceacbed', () => {
    const solver = new WordPassSolver(PART1_PASSWORD_POLICY);
    expect(Object.isFrozen(solver)).toBe(true);
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('dceacbed');
  });

  it('produces complete and sampled trace steps and validates maxSteps', () => {
    const solver = new WordPassSolver(PART1_PASSWORD_POLICY);
    const spec = solver.parse(EXAMPLE_INPUT);

    const full = solver.trace(spec);
    expect(Object.isFrozen(full)).toBe(true);
    expect(full).toHaveLength(8);
    expect(full[0]?.charIndex).toBe(0);
    expect(full[0]?.passwordSoFar).toBe('d');
    expect(full.at(-1)?.charIndex).toBe(7);
    expect(full.at(-1)?.passwordSoFar).toBe('dceacbed');

    const sampled = solver.trace(spec, { maxSteps: 4 });
    expect(sampled).toHaveLength(4);
    expect(sampled[0]?.charIndex).toBe(0);
    expect(sampled.at(-1)?.passwordSoFar).toBe('dceacbed');

    const single = solver.trace(spec, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]?.passwordSoFar).toBe('dceacbed');

    expect(DEFAULT_MAX_TRACE_STEPS).toBeGreaterThan(0);
    expect(() => solver.trace(spec, { maxSteps: 0 })).toThrow(/positive integer/i);
  });

  it('supports polymorphic transformSpec policies cleanly', () => {
    const shiftedPolicy = createWindowPolicy(
      'Shifted Pass',
      REVERSE_SLICE_RULE,
      (spec: WordPassSpec): WordPassSpec =>
        Object.freeze({ ...spec, passwordStart: spec.passwordStart + 1n, passwordLength: 4n }),
    );
    const solver = new WordPassSolver(shiftedPolicy);
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('ceac');
  });
});
