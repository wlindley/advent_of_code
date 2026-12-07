import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import type { ReachableCatalog } from './catalog';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MicrowaveReachabilitySolver,
  createSumReachablePolicy,
  type MicrowavePolicy,
} from './solver';

const EXAMPLE_INPUT = '[9] [*9] [/2] [1->9] [oct] [bksp]';

describe('2026 day05 shared microwave reachability solver', () => {
  it('solves the official example via executeSolver to 4268', () => {
    const solver = new MicrowaveReachabilitySolver(createSumReachablePolicy(3, 0n));
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('4268');
  });

  it('produces complete and uniformly sampled traces preserving endpoints', () => {
    const solver = new MicrowaveReachabilitySolver(createSumReachablePolicy(3, 0n));
    const parsed = solver.parse(EXAMPLE_INPUT);

    const fullTrace = solver.trace(parsed);
    expect(Object.isFrozen(fullTrace)).toBe(true);
    expect(fullTrace.length).toBe(22);
    expect(fullTrace[0]?.discoveredValue).toBe(0n);
    expect(fullTrace[0]?.activeButtonLabel).toBeNull();
    expect(fullTrace[0]?.sourceValue).toBeNull();
    expect(fullTrace[0]?.runningSum).toBe(0n);
    expect(fullTrace.at(-1)?.runningSum).toBe(4268n);
    expect(fullTrace.at(-1)?.discoveredCount).toBe(22);
    expect(fullTrace.at(-1)?.totalSteps).toBe(22);

    const sampled = solver.trace(parsed, { maxSteps: 6 });
    expect(sampled.length).toBe(6);
    expect(sampled[0]?.discoveredValue).toBe(0n);
    expect(sampled.at(-1)?.discoveredCount).toBe(22);
    expect(sampled.at(-1)?.runningSum).toBe(4268n);

    const single = solver.trace(parsed, { maxSteps: 1 });
    expect(single.length).toBe(1);
    expect(single[0]?.discoveredCount).toBe(22);

    expect(DEFAULT_MAX_TRACE_STEPS).toBeGreaterThan(0);
    expect(() => solver.trace(parsed, { maxSteps: 0 })).toThrow(/positive integer/i);
  });

  it('supports custom polymorphic policies without modifying shared solver logic', () => {
    const countPolicy: MicrowavePolicy = Object.freeze({
      maxPresses: 2,
      initialValue: 0n,
      summaryLabel: 'Reachable Count',
      summarize: (catalog: ReachableCatalog) => BigInt(catalog.size),
    });
    const solver = new MicrowaveReachabilitySolver(countPolicy);
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('6');
  });
});
