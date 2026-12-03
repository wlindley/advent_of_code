import { describe, expect, it } from 'vitest';
import {
  computeStressTestCells,
  MANHATTAN_DISTANCE_POLICY,
  spiralCoords,
  spiralManhattanDistance,
  SpiralMemorySolver,
  STRESS_TEST_POLICY,
} from './spiral';
import { DEFAULT_MAX_TRACE_STEPS } from './types';

function walkSpiralOracle(limit: number): Array<{ readonly x: number; readonly y: number }> {
  const dirs = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ] as const;
  const pts: Array<{ readonly x: number; readonly y: number }> = [{ x: 0, y: 0 }];
  let x = 0;
  let y = 0;
  let stepLen = 1;
  let dir = 0;
  while (pts.length < limit) {
    for (let rep = 0; rep < 2 && pts.length < limit; rep += 1) {
      const [dx, dy] = dirs[dir]!;
      for (let s = 0; s < stepLen && pts.length < limit; s += 1) {
        x += dx;
        y += dy;
        pts.push({ x, y });
      }
      dir = (dir + 1) % 4;
    }
    stepLen += 1;
  }
  return pts;
}

describe('spiralCoords and spiralManhattanDistance', () => {
  it('matches an independent step-by-step spiral walker for n = 1..500', () => {
    const expected = walkSpiralOracle(500);
    for (let n = 1; n <= 500; n += 1) {
      const actual = spiralCoords(n);
      expect(actual).toEqual(expected[n - 1]);
      expect(Object.isFrozen(actual)).toBe(true);
    }
  });

  it('solves all official Part 1 examples and a > 2^31 index', () => {
    expect(spiralManhattanDistance(1)).toBe(0);
    expect(spiralManhattanDistance(12)).toBe(3);
    expect(spiralManhattanDistance(23)).toBe(2);
    expect(spiralManhattanDistance(1024)).toBe(31);
    const largeSquare = 50001 * 50001;
    expect(largeSquare).toBeGreaterThan(2 ** 31);
    expect(spiralCoords(largeSquare)).toEqual({ x: 25000, y: -25000 });
    expect(spiralManhattanDistance(largeSquare)).toBe(50000);
  });

  it('rejects invalid indices', () => {
    expect(() => spiralCoords(0)).toThrow(RangeError);
    expect(() => spiralCoords(-4)).toThrow(RangeError);
    expect(() => spiralCoords(2.5)).toThrow(RangeError);
    expect(() => spiralCoords(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
  });
});

describe('computeStressTestCells (OEIS A141481)', () => {
  it('computes classic stress-test thresholds until exceeding target', () => {
    expect(STRESS_TEST_POLICY.solve(1)).toBe(2);
    expect(STRESS_TEST_POLICY.solve(2)).toBe(4);
    expect(STRESS_TEST_POLICY.solve(5)).toBe(10);
    expect(STRESS_TEST_POLICY.solve(23)).toBe(25);
    expect(STRESS_TEST_POLICY.solve(747)).toBe(806);
    const cells = computeStressTestCells(23);
    expect(Object.isFrozen(cells)).toBe(true);
    expect(cells.map((c) => c.value)).toEqual([1, 1, 2, 4, 5, 10, 11, 23, 25]);
  });

  it('rejects invalid targets', () => {
    expect(() => computeStressTestCells(0)).toThrow(RangeError);
    expect(() => computeStressTestCells(-1)).toThrow(RangeError);
    expect(() => computeStressTestCells(1.5)).toThrow(RangeError);
  });
});

describe('SpiralMemorySolver and bounded tracing', () => {
  it('traces Manhattan distance for small and large targets with sampling', () => {
    const p1 = new SpiralMemorySolver(MANHATTAN_DISTANCE_POLICY);
    expect(p1.mode).toBe('manhattan-distance');
    expect(p1.policyLabel).toBe('Manhattan Distance');
    expect(p1.parse(' 1024 ')).toBe(1024);
    expect(p1.solve(1024)).toBe(31);

    const oneFrames = p1.trace(1);
    expect(oneFrames).toHaveLength(1);
    expect(oneFrames[0]!.manhattanPath).toEqual([{ x: 0, y: 0 }]);
    expect(oneFrames[0]!.resultValue).toBe(0);

    const axisFrames = p1.trace(23, { maxSteps: 4 });
    expect(axisFrames).toHaveLength(4);
    expect(axisFrames[3]!.manhattanPath).toEqual([{ x: 0, y: -2 }, { x: 0, y: 0 }]);

    const cornerFrames = p1.trace(12, { maxSteps: 1 });
    expect(cornerFrames).toHaveLength(1);
    expect(cornerFrames[0]!.manhattanPath).toEqual([{ x: 2, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 0 }]);
    expect(cornerFrames[0]!.resultValue).toBe(3);

    const largeFrames = p1.trace(1024, { maxSteps: 5 });
    expect(largeFrames).toHaveLength(5);
    expect(largeFrames[4]!.activeCell.index).toBe(1024);
    expect(largeFrames[4]!.resultValue).toBe(31);
    expect(p1.trace(312051, {}).length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
  });

  it('traces stress-test cells with sampling and validates maxSteps', () => {
    const p2 = new SpiralMemorySolver(STRESS_TEST_POLICY);
    expect(p2.mode).toBe('stress-test');
    expect(p2.policyLabel).toBe('Neighbor Stress Test');
    const frames = p2.trace(747, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[0]!.activeCell.value).toBe(1);
    expect(frames[3]!.resultValue).toBe(806);
    expect(p2.trace(23, { maxSteps: 1 })[0]!.resultValue).toBe(25);
    expect(p2.trace(5).length).toBe(6);
    expect(() => p2.trace(5, { maxSteps: 0 })).toThrow(RangeError);
  });
});
