import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_HANDSHAKE_INPUT } from '../../shared';
import { solver } from './index';

describe('2020 Day 25 Part 1 solver', () => {
  it('solves the official Combo Breaker example to 14897079', () => {
    const result = executeSolver(solver, EXAMPLE_HANDSHAKE_INPUT);
    expect(result.answer).toBe(14897079);
  });

  it('produces full and bounded traces and rejects invalid inputs', () => {
    const keys = solver.parse(EXAMPLE_HANDSHAKE_INPUT);
    const full = solver.trace(keys);
    expect(full.length).toBeGreaterThan(0);
    expect(full[full.length - 1]!.encryptionKey).toBe(14897079);

    const bounded = solver.trace(keys, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded[5]!.encryptionKey).toBe(14897079);

    expect(() => solver.parse('bad')).toThrow(RangeError);
    expect(() => solver.trace(keys, { maxSteps: 0 })).toThrow(RangeError);
  });
});
