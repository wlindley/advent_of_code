import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import type { WarehouseProgram } from './types';
import {
  DEFAULT_MAX_TRACE_STEPS,
  PART1_WAREHOUSE_POLICY,
  WarehouseSolver,
  type WarehousePolicy,
} from './solver';

const EXAMPLE_PROGRAM = [
  'acc = acc + 48 if acc < 460',
  'acc = 1538 - acc',
  'acc = 2109 - acc if acc > 1055',
  'acc = acc + 513',
  'acc = acc + -8 if acc > 1554',
  'acc = 3937 - acc',
  'acc = 4773 - acc if acc > 2385',
  'acc = acc + 1 if acc > 2380',
  'acc = 4765 - acc if acc < 2382',
  'acc = acc + -1 if acc < 2384',
  'acc = 4769 - acc if acc < 2385',
  'acc = acc + -359',
].join('\n');

describe('2026 day11 shared WarehouseSolver', () => {
  it('solves the official 12-instruction example to 3545n', () => {
    const solver = new WarehouseSolver(PART1_WAREHOUSE_POLICY);
    expect(Object.isFrozen(solver)).toBe(true);
    expect(executeSolver(solver, EXAMPLE_PROGRAM).answer).toBe(3545n);
  });

  it('produces full and sampled traces and validates maxSteps', () => {
    const solver = new WarehouseSolver(PART1_WAREHOUSE_POLICY);
    const program = solver.parse(EXAMPLE_PROGRAM);

    const full = solver.trace(program);
    expect(Object.isFrozen(full)).toBe(true);
    expect(full).toHaveLength(13);
    expect(full[0]?.after).toBe(2026n);
    expect(full.at(-1)?.after).toBe(3545n);

    const sampled = solver.trace(program, { maxSteps: 5 });
    expect(sampled).toHaveLength(5);
    expect(sampled[0]?.detailLabel).toBe('Init');
    expect(sampled.at(-1)?.metricValue).toBe(3545n);

    const single = solver.trace(program, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]?.metricValue).toBe(3545n);

    expect(DEFAULT_MAX_TRACE_STEPS).toBeGreaterThan(0);
    expect(() => solver.trace(program, { maxSteps: 0 })).toThrow(/positive integer/i);
  });

  it('supports custom polymorphic WarehousePolicy instances', () => {
    const countPolicy: WarehousePolicy = Object.freeze({
      metricLabel: 'Count',
      secondaryLabel: 'Status',
      solve: (program: WarehouseProgram) => BigInt(program.instructions.length),
      trace: () => Object.freeze([]),
    });
    const solver = new WarehouseSolver(countPolicy);
    expect(executeSolver(solver, 'acc = acc + 1\nacc = 5 - acc').answer).toBe(2n);
  });
});
