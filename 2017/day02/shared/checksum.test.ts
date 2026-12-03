import { describe, expect, it } from 'vitest';
import {
  CorruptionChecksumSolver,
  EVEN_DIVISOR_POLICY,
  MIN_MAX_DIFF_POLICY,
  evaluateSpreadsheet,
  traceSpreadsheet,
} from './checksum';
import { parseSpreadsheet } from './parser';
import { DEFAULT_MAX_TRACE_STEPS } from './types';

const PART1_EXAMPLE = '5 1 9 5\n7 5 3\n2 4 6 8';
const PART2_EXAMPLE = '5 9 2 8\n9 4 7 3\n3 8 6 5';

describe('MIN_MAX_DIFF_POLICY & evaluateSpreadsheet', () => {
  it('computes official Part 1 example checksum (18) and frozen row evaluations', () => {
    const grid = parseSpreadsheet(PART1_EXAMPLE);
    const result = evaluateSpreadsheet(grid, MIN_MAX_DIFF_POLICY);

    expect(result.total).toBe(18);
    expect(result.rows).toHaveLength(3);
    expect(result.rows[0]).toEqual({
      rowIndex: 0,
      value: 8,
      primaryCol: 2,
      secondaryCol: 1,
      primaryValue: 9,
      secondaryValue: 1,
      expression: '9 - 1 = 8',
    });
    expect(result.rows[1]).toMatchObject({ value: 4, primaryCol: 0, secondaryCol: 2 });
    expect(result.rows[2]).toMatchObject({ value: 6, primaryCol: 3, secondaryCol: 0 });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.rows)).toBe(true);
    expect(Object.isFrozen(result.rows[0])).toBe(true);
  });

  it('handles single-element and negative-value rows with diff 0 or positive diff', () => {
    const single = evaluateSpreadsheet([[42]], MIN_MAX_DIFF_POLICY);
    expect(single.total).toBe(0);
    expect(single.rows[0]).toMatchObject({
      primaryCol: 0,
      secondaryCol: 0,
      expression: '42 - 42 = 0',
    });

    const negative = evaluateSpreadsheet([[-5, -1, -9]], MIN_MAX_DIFF_POLICY);
    expect(negative.total).toBe(8);
    expect(negative.rows[0]?.expression).toBe('-1 - -9 = 8');
  });

  it('rejects empty grid or empty row in MIN_MAX_DIFF_POLICY', () => {
    expect(() => evaluateSpreadsheet([], MIN_MAX_DIFF_POLICY)).toThrow(/empty|row/i);
    expect(() => MIN_MAX_DIFF_POLICY.evaluateRow([], 0)).toThrow(RangeError);
  });
});

describe('EVEN_DIVISOR_POLICY', () => {
  it('computes classic Part 2 example checksum (9) with exact dividend/divisor columns', () => {
    const grid = parseSpreadsheet(PART2_EXAMPLE);
    const result = evaluateSpreadsheet(grid, EVEN_DIVISOR_POLICY);

    expect(result.total).toBe(9);
    expect(result.rows[0]).toEqual({
      rowIndex: 0,
      value: 4,
      primaryCol: 3,
      secondaryCol: 2,
      primaryValue: 8,
      secondaryValue: 2,
      expression: '8 / 2 = 4',
    });
    expect(result.rows[1]?.value).toBe(3);
    expect(result.rows[2]?.value).toBe(2);
  });

  it('rejects rows with fewer than 2 entries, non-positive values, or no divisible pair', () => {
    expect(() => EVEN_DIVISOR_POLICY.evaluateRow([7], 0)).toThrow(RangeError);
    expect(() => EVEN_DIVISOR_POLICY.evaluateRow([], 0)).toThrow(RangeError);
    expect(() => EVEN_DIVISOR_POLICY.evaluateRow([8, 2, 0], 0)).toThrow(RangeError);
    expect(() => EVEN_DIVISOR_POLICY.evaluateRow([8, -2, 4], 0)).toThrow(RangeError);
    expect(() => EVEN_DIVISOR_POLICY.evaluateRow([3, 5, 7], 0)).toThrow(/divisible/i);
  });
});

describe('traceSpreadsheet & CorruptionChecksumSolver', () => {
  it('emits initial frame plus per-row frames when within maxSteps', () => {
    const grid = parseSpreadsheet(PART1_EXAMPLE);
    const frames = traceSpreadsheet(grid, MIN_MAX_DIFF_POLICY, 10);

    expect(Object.isFrozen(frames)).toBe(true);
    expect(frames).toHaveLength(4);
    expect(frames[0]).toMatchObject({
      step: 0,
      totalSteps: 3,
      mode: 'min-max-diff',
      completedRows: [],
      activeRow: null,
      runningTotal: 0,
    });
    expect(frames[1]).toMatchObject({
      step: 1,
      runningTotal: 8,
      activeRow: { rowIndex: 0, value: 8 },
    });
    expect(frames[3]).toMatchObject({
      step: 3,
      runningTotal: 18,
      activeRow: { rowIndex: 2, value: 6 },
    });
    expect(Object.isFrozen(frames[3])).toBe(true);
    expect(Object.isFrozen(frames[3]!.completedRows)).toBe(true);
  });

  it('samples accurately for maxSteps = 1 and maxSteps = 3 and rejects invalid maxSteps', () => {
    const grid = parseSpreadsheet(PART2_EXAMPLE);
    const single = traceSpreadsheet(grid, EVEN_DIVISOR_POLICY, 1);
    expect(single).toHaveLength(1);
    expect(single[0]!.step).toBe(3);
    expect(single[0]!.runningTotal).toBe(9);

    const sampled = traceSpreadsheet(grid, EVEN_DIVISOR_POLICY, 3);
    expect(sampled).toHaveLength(3);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[2]!.step).toBe(3);
    expect(sampled[2]!.runningTotal).toBe(9);

    expect(() => traceSpreadsheet(grid, MIN_MAX_DIFF_POLICY, 0)).toThrow(RangeError);
    expect(() => traceSpreadsheet(grid, MIN_MAX_DIFF_POLICY, 1.5)).toThrow(RangeError);
  });

  it('exposes solver getters, parse, solve, and trace options handling', () => {
    const part1 = new CorruptionChecksumSolver(MIN_MAX_DIFF_POLICY);
    expect(part1.mode).toBe('min-max-diff');
    expect(part1.policyLabel).toContain('Min');
    const grid1 = part1.parse(PART1_EXAMPLE);
    expect(part1.solve(grid1)).toBe(18);
    expect(part1.trace(grid1)).toHaveLength(4);
    expect(part1.trace(grid1, {})).toHaveLength(4);
    expect(part1.trace(grid1, { maxSteps: 2 })).toHaveLength(2);

    const part2 = new CorruptionChecksumSolver(EVEN_DIVISOR_POLICY);
    expect(part2.mode).toBe('even-divisor');
    expect(part2.policyLabel).toContain('Divisible');
    expect(part2.solve(part2.parse(PART2_EXAMPLE))).toBe(9);
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(48);
  });
});
