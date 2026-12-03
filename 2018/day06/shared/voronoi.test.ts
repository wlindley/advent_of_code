import { describe, expect, it } from 'vitest';
import {
  ChronalCoordinatesSolver,
  CoordinateField,
  EXAMPLE_COORDS_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_EXAMPLE_LIMIT_ANSWER,
  EXAMPLE_PART2_LIMIT,
  LARGEST_FINITE_AREA_POLICY,
  SAFE_REGION_10000_POLICY,
  VoronoiGridSnapshot,
  computeAxisDistances,
  computeVoronoiAnalysis,
  countSafeRegionSize,
  createSafeRegionPolicy,
  parseCoordinateField,
  traceSafeRegion,
  traceVoronoi,
  type CoordPoint,
} from './index';

function nextSeeded(state: number): number {
  return (Math.imul(state, 1664525) + 1013904223) >>> 0;
}

function generateRandomInput(seed: number, count: number): string {
  let s = seed;
  const seen = new Set<string>();
  const lines: string[] = [];
  while (lines.length < count) {
    s = nextSeeded(s);
    const x = (s % 41) - 20;
    s = nextSeeded(s);
    const y = (s % 41) - 20;
    const key = `${x},${y}`;
    if (!seen.has(key)) {
      seen.add(key);
      lines.push(`${x}, ${y}`);
    }
  }
  return lines.join('\n');
}

function bruteForcePart1(points: readonly CoordPoint[]): number | null {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const areas = new Array<number>(points.length).fill(0);
  const inf = new Uint8Array(points.length);
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      let bestDist = Infinity;
      let owner = -1;
      for (let i = 0; i < points.length; i += 1) {
        const d = Math.abs(x - points[i]!.x) + Math.abs(y - points[i]!.y);
        if (d < bestDist) {
          bestDist = d;
          owner = i;
        } else if (d === bestDist) {
          owner = -1;
        }
      }
      if (owner >= 0) {
        areas[owner] = areas[owner]! + 1;
        if (x === minX || x === maxX || y === minY || y === maxY) inf[owner] = 1;
      }
    }
  }
  let best = -1;
  for (let i = 0; i < areas.length; i += 1) {
    if (inf[i] === 0 && areas[i]! > best) best = areas[i]!;
  }
  return best === -1 ? null : best;
}

function bruteForcePart2(field: CoordinateField, limit: number): number {
  const b = field.bounds;
  const pad = Math.ceil(limit / field.count) + 1;
  let count = 0;
  for (let y = b.minY - pad; y <= b.maxY + pad; y += 1) {
    for (let x = b.minX - pad; x <= b.maxX + pad; x += 1) {
      let sum = 0;
      for (const p of field.points) sum += Math.abs(x - p.x) + Math.abs(y - p.y);
      if (sum < limit) count += 1;
    }
  }
  return count;
}

describe('2018 Day 6 shared domain', () => {
  it('solves the official example for Part 1 and Part 2 (limit = 32)', () => {
    const field = parseCoordinateField(EXAMPLE_COORDS_INPUT);
    expect(field.count).toBe(6);
    expect(field.bounds).toEqual({ minX: 1, maxX: 8, minY: 1, maxY: 9 });
    const analysis = computeVoronoiAnalysis(field);
    expect(analysis.bestPointId).toBe(4);
    expect(String(analysis.largestFiniteArea)).toBe(EXAMPLE_PART1_ANSWER);
    expect(analysis.areas[3]).toBe(9);
    expect(analysis.infiniteIds).toEqual([0, 1, 2, 5]);
    expect(analysis.snapshot.ownerAt(1, 1)).toBe(0);
    expect(analysis.snapshot.ownerAt(5, 1)).toBe(-1);
    expect(analysis.snapshot.copyOwners().length).toBe(8 * 9);
    expect(String(countSafeRegionSize(field, EXAMPLE_PART2_LIMIT))).toBe(
      EXAMPLE_PART2_EXAMPLE_LIMIT_ANSWER,
    );
  });

  it('handles safe regions extending outside bounding box and empty safe regions', () => {
    const lineField = parseCoordinateField('0, 0\n2, 0');
    expect(countSafeRegionSize(lineField, 10)).toBe(bruteForcePart2(lineField, 10));
    expect(countSafeRegionSize(lineField, 2)).toBe(0);
    expect(computeAxisDistances([0, 2], 2)).toEqual([]);
    const vertical = parseCoordinateField('0, 0\n0, 10');
    expect(countSafeRegionSize(vertical, 5)).toBe(0);
  });

  it('matches brute-force 2D oracles across 12 seeded random coordinate fields', () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const field = parseCoordinateField(generateRandomInput(seed * 97, 8 + (seed % 5)));
      const expectedP1 = bruteForcePart1(field.points);
      if (expectedP1 !== null) {
        expect(computeVoronoiAnalysis(field).largestFiniteArea).toBe(expectedP1);
      }
      const limit = 120 + seed * 15;
      expect(countSafeRegionSize(field, limit)).toBe(bruteForcePart2(field, limit));
    }
  });

  it('produces bounded Voronoi and safe-region traces and supports solver policies', () => {
    const field = parseCoordinateField(EXAMPLE_COORDS_INPUT);
    const vFrames = traceVoronoi(field, 4);
    expect(vFrames.map((f) => f.revealCount)).toEqual([1, 3, 4, 6]);
    expect(vFrames[0]?.bestPointId).toBeNull();
    expect(vFrames[3]?.largestFiniteArea).toBe(17);

    const sFrames = traceSafeRegion(field, EXAMPLE_PART2_LIMIT, 5);
    expect(sFrames).toHaveLength(4);
    expect(sFrames[3]?.safeRegionSize).toBe(16);
    expect(traceSafeRegion(field, EXAMPLE_PART2_LIMIT, 2)).toHaveLength(2);
    expect(traceSafeRegion(field, 5, 5)[0]?.safeRegionSize).toBe(0);

    const p1 = new ChronalCoordinatesSolver(LARGEST_FINITE_AREA_POLICY);
    expect(p1.policyLabel).toBe('Largest Finite Area');
    expect(p1.solve(p1.parse(EXAMPLE_COORDS_INPUT))).toBe(17);
    expect(p1.trace(field, { maxSteps: 3 })).toHaveLength(3);

    const p2Example = new ChronalCoordinatesSolver(createSafeRegionPolicy(EXAMPLE_PART2_LIMIT));
    expect(p2Example.solve(field)).toBe(16);
    expect(p2Example.trace(field).at(-1)?.safeRegionSize).toBe(16);
    expect(SAFE_REGION_10000_POLICY.id).toBe('safe-region');
    expect(SAFE_REGION_10000_POLICY.solve(field)).toBe(countSafeRegionSize(field, 10_000));
  });

  it('rejects invalid inputs, bounds, limits, and all-infinite fields', () => {
    expect(() => parseCoordinateField('  \n ')).toThrow(RangeError);
    expect(() => parseCoordinateField('1, 2\nbad')).toThrow(SyntaxError);
    expect(() => parseCoordinateField('1, 2\n1, 2')).toThrow(RangeError);
    expect(() => new CoordinateField([])).toThrow(RangeError);
    expect(() => new CoordinateField([{ id: -1, x: 0, y: 0 }])).toThrow(RangeError);
    expect(() => new CoordinateField([{ id: 0, x: 1.5, y: 0 }])).toThrow(RangeError);
    expect(() => computeVoronoiAnalysis(parseCoordinateField('0, 0\n5, 5'))).toThrow(RangeError);
    expect(() => countSafeRegionSize(parseCoordinateField('0, 0'), 0)).toThrow(RangeError);
    expect(() => traceSafeRegion(parseCoordinateField('0, 0'), -2, 5)).toThrow(RangeError);
    expect(() => createSafeRegionPolicy(0)).toThrow(RangeError);
    expect(() => traceVoronoi(parseCoordinateField('0, 0'), 0)).toThrow(RangeError);
    expect(() => new VoronoiGridSnapshot({ minX: 2, maxX: 1, minY: 0, maxY: 0 }, new Int16Array(1))).toThrow(RangeError);
    expect(() => new VoronoiGridSnapshot({ minX: 0, maxX: 1, minY: 0, maxY: 0 }, new Int16Array(1))).toThrow(RangeError);
    const snap = new VoronoiGridSnapshot({ minX: 0, maxX: 1, minY: 0, maxY: 1 }, new Int16Array(4));
    expect(() => snap.ownerAt(2, 0)).toThrow(RangeError);
    expect(() => snap.ownerAt(0, -1)).toThrow(RangeError);
  });
});
