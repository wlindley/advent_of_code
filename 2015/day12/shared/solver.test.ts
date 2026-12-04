import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { IGNORE_RED_OBJECTS_POLICY, INCLUDE_ALL_OBJECTS_POLICY } from './ledger';
import { AccountingLedgerSolver } from './solver';

describe('AccountingLedgerSolver', () => {
  it('solves JSON ledgers with Part 1 and Part 2 policies via executeSolver', () => {
    const part1 = new AccountingLedgerSolver(INCLUDE_ALL_OBJECTS_POLICY);
    const part2 = new AccountingLedgerSolver(IGNORE_RED_OBJECTS_POLICY);
    expect(part1.policy).toBe(INCLUDE_ALL_OBJECTS_POLICY);
    expect(Object.isFrozen(part1)).toBe(true);

    const sample = '[1,{"c":"red","b":2},3,{"a":4,"d":-1}]';
    expect(part1.parse(sample)).toBe(sample);
    expect(executeSolver(part1, sample).answer).toBe('9');
    expect(executeSolver(part2, sample).answer).toBe('7');
  });

  it('produces bounded trace steps with default and custom maxSteps', () => {
    const solver = new AccountingLedgerSolver(IGNORE_RED_OBJECTS_POLICY);
    const defaultTrace = solver.trace('[1,{"c":"red","b":2},3]');
    expect(defaultTrace).toHaveLength(3);
    expect(defaultTrace.at(-1)?.runningSum).toBe(4);

    const many = JSON.stringify(Array.from({ length: 300 }, (_, i) => i + 1));
    expect(solver.trace(many).length).toBeLessThanOrEqual(240);

    const compact = solver.trace(many, { maxSteps: 8 });
    expect(compact).toHaveLength(8);
    expect(compact.at(-1)?.runningSum).toBe(45150);
  });

  it('propagates parse and trace option validation errors', () => {
    const solver = new AccountingLedgerSolver(INCLUDE_ALL_OBJECTS_POLICY);
    expect(() => solver.solve('')).toThrow(SyntaxError);
    expect(() => solver.trace('[1,2]', { maxSteps: 0 })).toThrow(RangeError);
  });
});
