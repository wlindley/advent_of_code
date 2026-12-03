import { sampleTraceIndices, SummedAreaTable2D, validateMaxSteps } from '../../../shared/core';
import {
  FabricClaim,
  FabricCoverageMap,
  FabricPlan,
  type FabricMode,
  type FabricTraceFrame,
} from './types';

function stampDiffArray(claims: readonly FabricClaim[], width: number, height: number): Int32Array {
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new RangeError(`Fabric bounds must be positive integers, got ${width}x${height}`);
  }
  const stride = width + 1;
  const diff = new Int32Array(stride * (height + 1));
  for (let i = 0; i < claims.length; i += 1) {
    const c = claims[i]!;
    if (c.right > width || c.bottom > height) {
      throw new RangeError(`Claim #${c.id} exceeds ${width}x${height} bounds`);
    }
    const tl = c.top * stride + c.left;
    const tr = c.top * stride + c.right;
    const bl = c.bottom * stride + c.left;
    const br = c.bottom * stride + c.right;
    diff[tl] = diff[tl]! + 1;
    diff[tr] = diff[tr]! - 1;
    diff[bl] = diff[bl]! - 1;
    diff[br] = diff[br]! + 1;
  }
  return diff;
}

function integrateDiffGrid(diff: Int32Array, width: number, height: number): Uint16Array {
  const stride = width + 1;
  const grid = new Uint16Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * stride;
    for (let x = 1; x < width; x += 1) {
      diff[row + x] = diff[row + x]! + diff[row + x - 1]!;
    }
  }
  for (let y = 0; y < height; y += 1) {
    const row = y * stride;
    const outRow = y * width;
    for (let x = 0; x < width; x += 1) {
      if (y > 0) diff[row + x] = diff[row + x]! + diff[row - stride + x]!;
      grid[outRow + x] = diff[row + x]!;
    }
  }
  return grid;
}

/** Builds a row-major `Uint16Array` coverage grid in O(N + W * H) via a 2D difference array. */
export function buildCoverageGrid(
  claims: readonly FabricClaim[],
  width: number,
  height: number,
): Uint16Array {
  const diff = stampDiffArray(claims, width, height);
  return integrateDiffGrid(diff, width, height);
}

function countGridOverlaps(grid: Uint16Array): number {
  let overlaps = 0;
  for (let i = 0; i < grid.length; i += 1) {
    if (grid[i]! >= 2) overlaps += 1;
  }
  return overlaps;
}

/** Counts square inches claimed by two or more rectangles. */
export function countOverlappingInches(plan: FabricPlan): number {
  const grid = buildCoverageGrid(plan.claims, plan.boundsWidth, plan.boundsHeight);
  return countGridOverlaps(grid);
}

function findIntactClaim(plan: FabricPlan): FabricClaim {
  const width = plan.boundsWidth;
  const height = plan.boundsHeight;
  const grid = buildCoverageGrid(plan.claims, width, height);
  const sat = SummedAreaTable2D.fromGrid(width, height, (x, y) =>
    grid[y * width + x]! >= 2 ? 1 : 0,
  );
  const matches: FabricClaim[] = [];
  for (let i = 0; i < plan.claims.length; i += 1) {
    const claim = plan.claims[i]!;
    if (sat.rectSum(claim.left, claim.top, claim.right, claim.bottom) === 0) {
      matches.push(claim);
    }
  }
  if (matches.length !== 1) {
    throw new RangeError(`Expected exactly 1 intact claim, found ${matches.length}`);
  }
  return matches[0]!;
}

/** Finds the unique claim ID whose rectangle has zero overlapping square inches. */
export function findIntactClaimId(plan: FabricPlan): number {
  return findIntactClaim(plan).id;
}

/** Builds bounded sampled trace frames across cumulative claim application steps `0..count`. */
export function traceFabric(
  plan: FabricPlan,
  mode: FabricMode,
  maxSteps: number,
): readonly FabricTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const width = plan.boundsWidth;
  const height = plan.boundsHeight;
  const finalIntact = mode === 'intact-claim' ? findIntactClaim(plan) : null;
  const indices = sampleTraceIndices(plan.count + 1, limit);
  const frames: FabricTraceFrame[] = [];
  for (let i = 0; i < indices.length; i += 1) {
    const appliedCount = indices[i]!;
    const grid = buildCoverageGrid(plan.claims.slice(0, appliedCount), width, height);
    const isFinal = appliedCount === plan.count;
    frames.push(
      Object.freeze({
        stepIndex: appliedCount,
        appliedCount,
        totalClaims: plan.count,
        mode,
        latestClaim: appliedCount > 0 ? plan.claims[appliedCount - 1]! : null,
        overlapInches: countGridOverlaps(grid),
        intactClaim: isFinal ? finalIntact : null,
        coverage: new FabricCoverageMap(width, height, grid),
      }),
    );
  }
  return Object.freeze(frames);
}
