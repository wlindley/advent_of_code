import { describe, expect, it } from 'vitest';
import {
  buildCoverageGrid,
  countOverlappingInches,
  EXAMPLE_CLAIMS_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  FabricClaim,
  FabricCoverageMap,
  FabricPlan,
  FabricSolver,
  findIntactClaimId,
  INTACT_CLAIM_POLICY,
  OVERLAP_AREA_POLICY,
  parseFabricPlan,
  traceFabric,
} from './index';

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function bruteForceOracle(claims: readonly FabricClaim[]): { overlap: number; intactIds: number[] } {
  const cellCounts = new Map<string, number>();
  for (const c of claims) {
    for (let y = c.top; y < c.bottom; y += 1) {
      for (let x = c.left; x < c.right; x += 1) {
        const key = `${x},${y}`;
        cellCounts.set(key, (cellCounts.get(key) ?? 0) + 1);
      }
    }
  }
  let overlap = 0;
  for (const count of cellCounts.values()) {
    if (count >= 2) overlap += 1;
  }
  const intactIds: number[] = [];
  for (const c of claims) {
    let clean = true;
    for (let y = c.top; y < c.bottom && clean; y += 1) {
      for (let x = c.left; x < c.right; x += 1) {
        if ((cellCounts.get(`${x},${y}`) ?? 0) >= 2) {
          clean = false;
          break;
        }
      }
    }
    if (clean) intactIds.push(c.id);
  }
  return { overlap, intactIds };
}

describe('2018 Day 3 shared fabric domain', () => {
  it('solves the official example for overlap area and intact claim', () => {
    const plan = parseFabricPlan(EXAMPLE_CLAIMS_INPUT);
    expect(plan.count).toBe(3);
    expect(plan.boundsWidth).toBe(7);
    expect(plan.boundsHeight).toBe(7);
    expect(String(countOverlappingInches(plan))).toBe(EXAMPLE_PART1_ANSWER);
    expect(String(findIntactClaimId(plan))).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('handles adjacent non-overlapping edges and triple+ overlaps accurately', () => {
    const adjacent = parseFabricPlan('#1 @ 0,0: 2x2\n#2 @ 2,0: 2x2\n#3 @ 0,2: 2x2');
    expect(countOverlappingInches(adjacent)).toBe(0);
    expect(() => findIntactClaimId(adjacent)).toThrow(RangeError);

    const triple = parseFabricPlan('#1 @ 1,1: 3x3\n#2 @ 1,1: 3x3\n#3 @ 2,2: 2x2\n#4 @ 5,5: 1x1');
    expect(countOverlappingInches(triple)).toBe(9);
    expect(findIntactClaimId(triple)).toBe(4);
    expect(() => findIntactClaimId(parseFabricPlan('#1 @ 0,0: 2x2\n#2 @ 0,0: 2x2'))).toThrow(RangeError);
  });

  it('matches brute-force oracle across 15 seeded random claim sets', () => {
    const rand = createPrng(20180301);
    for (let trial = 0; trial < 15; trial += 1) {
      const claims: FabricClaim[] = [];
      const count = 4 + Math.floor(rand() * 8);
      for (let i = 1; i <= count; i += 1) {
        claims.push(
          new FabricClaim(
            i,
            Math.floor(rand() * 14),
            Math.floor(rand() * 14),
            1 + Math.floor(rand() * 5),
            1 + Math.floor(rand() * 5),
          ),
        );
      }
      const plan = new FabricPlan(claims);
      const expected = bruteForceOracle(claims);
      expect(countOverlappingInches(plan)).toBe(expected.overlap);
      if (expected.intactIds.length === 1) {
        expect(findIntactClaimId(plan)).toBe(expected.intactIds[0]);
      } else {
        expect(() => findIntactClaimId(plan)).toThrow(RangeError);
      }
    }
  });

  it('validates claim fields, plan invariants, parser syntax, coverage map, and trace limits', () => {
    const claim = new FabricClaim(7, 2, 3, 4, 5);
    expect([claim.right, claim.bottom, claim.area]).toEqual([6, 8, 20]);
    expect(() => new FabricClaim(0, 0, 0, 1, 1)).toThrow(RangeError);
    expect(() => new FabricClaim(1, -1, 0, 1, 1)).toThrow(RangeError);
    expect(() => new FabricClaim(1, 0, 0, 0, 1)).toThrow(RangeError);
    expect(() => new FabricClaim(1, 0, 0, 1, 1.5)).toThrow(RangeError);

    expect(() => new FabricPlan([])).toThrow(RangeError);
    expect(() => new FabricPlan([claim, new FabricClaim(7, 0, 0, 1, 1)])).toThrow(RangeError);
    expect(() => parseFabricPlan('   \n  ')).toThrow(RangeError);
    expect(() => parseFabricPlan('#1 @ 1,3: 4x4\nbad line')).toThrow(SyntaxError);

    const grid = buildCoverageGrid([new FabricClaim(1, 0, 0, 2, 2)], 3, 3);
    const map = new FabricCoverageMap(3, 3, grid);
    expect(map.countAt(1, 1)).toBe(1);
    expect(map.countAt(2, 2)).toBe(0);
    expect(map.copyCounts()).toEqual(grid);
    expect(() => map.countAt(-1, 0)).toThrow(RangeError);
    expect(() => map.countAt(3, 0)).toThrow(RangeError);
    expect(() => map.countAt(0, -1)).toThrow(RangeError);
    expect(() => map.countAt(0, 3)).toThrow(RangeError);
    expect(() => new FabricCoverageMap(0, 2, new Uint16Array(0))).toThrow(RangeError);
    expect(() => new FabricCoverageMap(2, 2, new Uint16Array(3))).toThrow(RangeError);
    expect(() => buildCoverageGrid([], 0, 2)).toThrow(RangeError);
    expect(() => buildCoverageGrid([new FabricClaim(1, 2, 0, 2, 2)], 3, 3)).toThrow(RangeError);
    expect(() => buildCoverageGrid([new FabricClaim(1, 0, 2, 2, 2)], 3, 3)).toThrow(RangeError);
  });

  it('produces sampled trace frames for both overlap-area and intact-claim modes', () => {
    const plan = parseFabricPlan(`\n${EXAMPLE_CLAIMS_INPUT}\n`);
    const part1Frames = traceFabric(plan, 'overlap-area', 3);
    expect(part1Frames.map((f) => f.appliedCount)).toEqual([0, 2, 3]);
    expect(part1Frames[0]?.latestClaim).toBeNull();
    expect(part1Frames[2]?.overlapInches).toBe(4);
    expect(part1Frames[2]?.intactClaim).toBeNull();

    const part2Frames = traceFabric(plan, 'intact-claim', 10);
    expect(part2Frames.map((f) => f.appliedCount)).toEqual([0, 1, 2, 3]);
    expect(part2Frames[2]?.intactClaim).toBeNull();
    expect(part2Frames[3]?.intactClaim?.id).toBe(3);
    expect(() => traceFabric(plan, 'overlap-area', 0)).toThrow(RangeError);
  });

  it('executes both policies through FabricSolver', () => {
    const overlapSolver = new FabricSolver(OVERLAP_AREA_POLICY);
    const intactSolver = new FabricSolver(INTACT_CLAIM_POLICY);
    expect(overlapSolver.policyLabel).toBe('Overlap Area');
    expect(intactSolver.policyLabel).toBe('Intact Claim');
    const plan = overlapSolver.parse(EXAMPLE_CLAIMS_INPUT);
    expect(overlapSolver.solve(plan)).toBe(4);
    expect(intactSolver.solve(plan)).toBe(3);
    expect(overlapSolver.trace(plan).length).toBe(4);
    expect(intactSolver.trace(plan, { maxSteps: 2 }).map((f) => f.appliedCount)).toEqual([0, 3]);
  });
});
