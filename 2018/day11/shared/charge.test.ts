import { describe, expect, it } from 'vitest';
import {
  ANY_SIZE_POLICY,
  buildFuelGrid,
  ChronalChargeSolver,
  computeBestSquaresBySize,
  computeFuelCellPower,
  DEFAULT_GRID_SIZE,
  FIXED_3X3_POLICY,
  parseGridSerialNumber,
  traceChargeSearch,
} from './index';

function bruteForceSquareSum(
  serial: number,
  x0: number,
  y0: number,
  size: number,
): number {
  let sum = 0;
  for (let y = y0; y < y0 + size; y += 1) {
    for (let x = x0; x < x0 + size; x += 1) {
      sum += computeFuelCellPower(x, y, serial);
    }
  }
  return sum;
}

describe('parseGridSerialNumber', () => {
  it('parses trimmed non-negative integers and rejects invalid inputs', () => {
    expect(parseGridSerialNumber(' 42 \n')).toBe(42);
    expect(parseGridSerialNumber('0')).toBe(0);
    expect(() => parseGridSerialNumber('   ')).toThrow(SyntaxError);
    expect(() => parseGridSerialNumber('-5')).toThrow(RangeError);
    expect(() => parseGridSerialNumber('12 34')).toThrow(SyntaxError);
    expect(() => parseGridSerialNumber('12.5')).toThrow(SyntaxError);
    expect(() => parseGridSerialNumber('abc')).toThrow(SyntaxError);
    expect(() => parseGridSerialNumber('99999999999999999')).toThrow(RangeError);
  });
});

describe('computeFuelCellPower and FuelGrid', () => {
  it('matches all official cell power examples', () => {
    expect(computeFuelCellPower(3, 5, 8)).toBe(4);
    expect(computeFuelCellPower(122, 79, 57)).toBe(-5);
    expect(computeFuelCellPower(217, 196, 39)).toBe(0);
    expect(computeFuelCellPower(101, 153, 71)).toBe(4);
  });

  it('validates grid construction, bounds, and defensive copies', () => {
    expect(() => buildFuelGrid(-1, 10)).toThrow(RangeError);
    expect(() => buildFuelGrid(1.5, 10)).toThrow(RangeError);
    expect(() => buildFuelGrid(1, 0)).toThrow(RangeError);
    expect(() => buildFuelGrid(1, 2.5)).toThrow(RangeError);

    const grid = buildFuelGrid(8, 5);
    expect(Object.isFrozen(grid)).toBe(true);
    expect(grid.powerAt(3, 5)).toBe(4);
    expect(() => grid.powerAt(0, 1)).toThrow(RangeError);
    expect(() => grid.powerAt(6, 1)).toThrow(RangeError);
    expect(() => grid.powerAt(1, 0)).toThrow(RangeError);
    expect(() => grid.powerAt(1, 6)).toThrow(RangeError);
    expect(() => grid.powerAt(1.5, 1)).toThrow(RangeError);
    expect(() => grid.squareSum(1, 1, 0)).toThrow(RangeError);
    expect(() => grid.squareSum(1, 1, 6)).toThrow(RangeError);
    expect(() => grid.squareSum(4, 1, 3)).toThrow(RangeError);
    expect(() => grid.squareSum(1, 4, 3)).toThrow(RangeError);
    expect(() => grid.squareSum(0, 1, 2)).toThrow(RangeError);
    expect(() => grid.squareSum(1, 0, 2)).toThrow(RangeError);

    const copy = grid.extractPowersCopy();
    copy[0] = 99;
    expect(grid.powerAt(1, 1)).not.toBe(99);
  });

  it('matches brute-force square sums across a 12x12 grid', () => {
    const serial = 73;
    const grid = buildFuelGrid(serial, 12);
    for (let size = 1; size <= 12; size += 1) {
      for (let y = 1; y <= 13 - size; y += 1) {
        for (let x = 1; x <= 13 - size; x += 1) {
          expect(grid.squareSum(x, y, size)).toBe(
            bruteForceSquareSum(serial, x, y, size),
          );
        }
      }
    }
  });
});

describe('ChargePolicy and ChronalChargeSolver', () => {
  it('matches official Part 1 and Part 2 examples on 300x300 grids', () => {
    const p1 = new ChronalChargeSolver(FIXED_3X3_POLICY, DEFAULT_GRID_SIZE);
    const p2 = new ChronalChargeSolver(ANY_SIZE_POLICY, DEFAULT_GRID_SIZE);
    expect(p1.mode).toBe('fixed-3x3');
    expect(p2.mode).toBe('any-size');
    expect(p1.policyLabel).toContain('3');
    expect(p2.policyLabel).toContain('Any');

    const g18 = p1.parse('18');
    const g42 = p1.parse('42');
    expect(p1.solve(g18)).toBe('33,45');
    expect(p1.solveDetailed(g18).square.totalPower).toBe(29);
    expect(p1.solve(g42)).toBe('21,61');
    expect(p1.solveDetailed(g42).square.totalPower).toBe(30);

    expect(p2.solve(g18)).toBe('90,269,16');
    expect(p2.solveDetailed(g18).square.totalPower).toBe(113);
    expect(p2.solve(g42)).toBe('232,251,12');
    expect(p2.solveDetailed(g42).square.totalPower).toBe(119);
  });

  it('computes per-size optima and validates solver gridSize', () => {
    expect(() => new ChronalChargeSolver(FIXED_3X3_POLICY, 0)).toThrow(RangeError);
    const small = buildFuelGrid(18, 10);
    const bySize = computeBestSquaresBySize(small);
    expect(bySize).toHaveLength(10);
    expect(bySize[0]!.xEnd).toBe(bySize[0]!.x);
    expect(bySize[2]!.yEnd).toBe(bySize[2]!.y + 2);

    const tiny = buildFuelGrid(18, 2);
    expect(() => FIXED_3X3_POLICY.solve(tiny)).toThrow(RangeError);
  });
});

describe('traceChargeSearch', () => {
  it('produces bounded traces ending at the optimal square for both modes', () => {
    const grid = buildFuelGrid(18, 15);
    expect(() => traceChargeSearch(buildFuelGrid(18, 2), 'fixed-3x3', 5)).toThrow(RangeError);
    expect(() => traceChargeSearch(grid, 'fixed-3x3', 0)).toThrow(RangeError);

    const p1Frames = traceChargeSearch(grid, 'fixed-3x3', 6);
    expect(p1Frames).toHaveLength(6);
    expect(p1Frames[0]!.peakPowerBySize).toHaveLength(0);
    expect(p1Frames[p1Frames.length - 1]!.bestSoFar).toEqual(FIXED_3X3_POLICY.solve(grid));

    const p2Frames = traceChargeSearch(grid, 'any-size', 5);
    expect(p2Frames).toHaveLength(5);
    expect(p2Frames[p2Frames.length - 1]!.peakPowerBySize).toHaveLength(15);
    expect(p2Frames[p2Frames.length - 1]!.bestSoFar).toEqual(ANY_SIZE_POLICY.solve(grid));

    const solver = new ChronalChargeSolver(FIXED_3X3_POLICY, 10);
    const parsed = solver.parse('18');
    expect(solver.trace(parsed)).toHaveLength(8);
    expect(solver.trace(parsed, { maxSteps: 4 })).toHaveLength(4);
  });
});
