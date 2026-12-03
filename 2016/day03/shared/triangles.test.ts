import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { parseSideRows } from './parser';
import {
  COLUMN_GROUPING_POLICY,
  ROW_GROUPING_POLICY,
  TrianglesSolver,
  evaluateTriangle,
  isValidTriangle,
} from './triangles';
import { DEFAULT_MAX_TRACE_STEPS } from './types';

const DUAL_EXAMPLE = [
  '101 301 501',
  '102 302 502',
  '103 303 503',
  '201 401 601',
  '202 402 602',
  '203 403 603',
].join('\n');

describe('isValidTriangle', () => {
  it.each([
    [3, 4, 5],
    [4, 5, 3],
    [5, 3, 4],
  ] as const)('accepts valid triangle %j', (a, b, c) => {
    expect(isValidTriangle([a, b, c])).toBe(true);
  });

  it.each([
    [5, 10, 25],
    [5, 25, 10],
    [25, 5, 10],
    [5, 10, 15],
  ] as const)('rejects impossible or degenerate triangle %j', (a, b, c) => {
    expect(isValidTriangle([a, b, c])).toBe(false);
  });
});

describe('evaluateTriangle', () => {
  it('returns sortedSides, margin, and validity for valid, invalid, and degenerate triples', () => {
    const valid = evaluateTriangle(0, [5, 3, 4]);
    expect(valid).toEqual({
      index: 0, sides: [5, 3, 4], sortedSides: [3, 4, 5], isValid: true, margin: 2,
    });
    expect(Object.isFrozen(valid)).toBe(true);
    expect(Object.isFrozen(valid.sortedSides)).toBe(true);

    expect(evaluateTriangle(1, [5, 10, 25])).toMatchObject({
      sortedSides: [5, 10, 25], isValid: false, margin: -10,
    });
    expect(evaluateTriangle(2, [5, 15, 10])).toMatchObject({
      sortedSides: [5, 10, 15], isValid: false, margin: 0,
    });
  });
});

describe('grouping policies', () => {
  it('ROW_GROUPING_POLICY preserves rows in row mode', () => {
    expect(ROW_GROUPING_POLICY.mode).toBe('rows');
    const rows = parseSideRows('5 10 25\n3 4 5');
    expect(ROW_GROUPING_POLICY.extractTriples(rows)).toEqual([[5, 10, 25], [3, 4, 5]]);
  });

  it('COLUMN_GROUPING_POLICY groups blocks of 3 rows vertically in column mode', () => {
    expect(COLUMN_GROUPING_POLICY.mode).toBe('columns');
    const rows = parseSideRows(DUAL_EXAMPLE);
    expect(COLUMN_GROUPING_POLICY.extractTriples(rows)).toEqual([
      [101, 102, 103], [301, 302, 303], [501, 502, 503],
      [201, 202, 203], [401, 402, 403], [601, 602, 603],
    ]);
  });

  it.each([1, 2, 4])('COLUMN_GROUPING_POLICY throws when row count %i is not a multiple of 3', (count) => {
    const rows = Array.from({ length: count }, () => [3, 4, 5] as const);
    expect(() => COLUMN_GROUPING_POLICY.extractTriples(rows)).toThrow(/multiple of 3/i);
  });
});

describe('TrianglesSolver', () => {
  const rowSolver = new TrianglesSolver(ROW_GROUPING_POLICY);
  const colSolver = new TrianglesSolver(COLUMN_GROUPING_POLICY);

  it('solves dual-purpose 6-row example as 3 row-wise and 6 column-wise', () => {
    expect(rowSolver.mode).toBe('rows');
    expect(colSolver.mode).toBe('columns');
    expect(executeSolver(rowSolver, DUAL_EXAMPLE).answer).toBe(3);
    expect(executeSolver(colSolver, DUAL_EXAMPLE).answer).toBe(6);
  });

  it('handles empty candidate list in solve and trace', () => {
    expect(rowSolver.solve([])).toBe(0);
    expect(rowSolver.trace([])).toEqual([]);
  });

  it('emits detailed trace frames and supports trace options', () => {
    const rows = rowSolver.parse(DUAL_EXAMPLE);
    const all = rowSolver.trace(rows);
    expect(all).toHaveLength(6);
    expect(all[0]).toMatchObject({
      step: 1, totalSteps: 6, mode: 'rows', checkedCount: 1, totalCandidates: 6, validSoFar: 0,
      current: { index: 0, sides: [101, 301, 501], isValid: false, margin: -99 },
    });
    expect(all[0]!.summary).toContain('INVALID');
    expect(all[5]).toMatchObject({
      step: 6, totalSteps: 6, checkedCount: 6, totalCandidates: 6, validSoFar: 3,
      current: { index: 5, sides: [203, 403, 603], isValid: true, margin: 3 },
    });
    expect(all[5]!.summary).toContain('VALID');

    expect(colSolver.trace(rows, {})).toHaveLength(6);

    const sampled = colSolver.trace(rows, { maxSteps: 3 });
    expect(sampled).toHaveLength(3);
    expect(sampled.map((f) => f.step)).toEqual([1, 4, 6]);
    expect(sampled[2]!.validSoFar).toBe(6);

    const single = rowSolver.trace(rows, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.step).toBe(6);
    expect(single[0]!.validSoFar).toBe(3);
  });

  it('caps large inputs at DEFAULT_MAX_TRACE_STEPS', () => {
    const many = Array.from({ length: 100 }, () => '3 4 5').join('\n');
    const frames = rowSolver.trace(rowSolver.parse(many));
    expect(frames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(frames[0]!.step).toBe(1);
    expect(frames[frames.length - 1]!.step).toBe(100);
    expect(frames[frames.length - 1]!.validSoFar).toBe(100);
  });

  it.each([0, -2, 2.5])('rejects invalid maxSteps=%s', (maxSteps) => {
    const rows = rowSolver.parse('3 4 5');
    expect(() => rowSolver.trace(rows, { maxSteps })).toThrow(RangeError);
  });
});
