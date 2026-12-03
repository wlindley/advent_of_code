import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  VoronoiGridSnapshot,
  assertPositiveInt,
  type ChronalTraceFrame,
  type CoordBounds,
  type CoordinateField,
} from './types';

function compareAsc(a: number, b: number): number {
  return a - b;
}

function sumAbsDiff(coords: readonly number[], u: number): number {
  let total = 0;
  for (let i = 0; i < coords.length; i += 1) total += Math.abs(u - coords[i]!);
  return total;
}

function collectHalfAxis(
  coords: readonly number[],
  start: number,
  step: number,
  limit: number,
  out: number[],
): void {
  for (let u = start; ; u += step) {
    const d = sumAbsDiff(coords, u);
    if (d >= limit) break;
    out.push(d);
  }
}

/** Computes all 1D Manhattan distance sums D(u) < limit from sorted coordinates. */
export function computeAxisDistances(
  sortedCoords: readonly number[],
  limit: number,
): readonly number[] {
  const m = sortedCoords[Math.floor(sortedCoords.length / 2)]!;
  const dMedian = sumAbsDiff(sortedCoords, m);
  if (dMedian >= limit) return Object.freeze([]);
  const out = [dMedian];
  collectHalfAxis(sortedCoords, m - 1, -1, limit, out);
  collectHalfAxis(sortedCoords, m + 1, 1, limit, out);
  return Object.freeze(out);
}

/** Counts all integer 2D points with total Manhattan distance < limit via separable 1D sweep. */
export function countSafeRegionSize(field: CoordinateField, limit: number): number {
  const validLimit = assertPositiveInt(limit, 'limit');
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < field.points.length; i += 1) {
    xs.push(field.points[i]!.x);
    ys.push(field.points[i]!.y);
  }
  const dx = [...computeAxisDistances(xs.sort(compareAsc), validLimit)].sort(compareAsc);
  const dy = [...computeAxisDistances(ys.sort(compareAsc), validLimit)].sort(compareAsc);
  let total = 0;
  let j = dy.length - 1;
  for (let i = 0; i < dx.length; i += 1) {
    while (j >= 0 && dx[i]! + dy[j]! >= validLimit) j -= 1;
    if (j < 0) break;
    total += j + 1;
  }
  return total;
}

function computeTotalDistGrid(field: CoordinateField): {
  readonly dists: Int32Array;
  readonly minTotalDist: number;
} {
  const b = field.bounds;
  const width = b.maxX - b.minX + 1;
  const dists = new Int32Array(width * (b.maxY - b.minY + 1));
  let minTotalDist = Infinity;
  for (let y = b.minY; y <= b.maxY; y += 1) {
    for (let x = b.minX; x <= b.maxX; x += 1) {
      let sum = 0;
      for (let i = 0; i < field.points.length; i += 1) {
        const p = field.points[i]!;
        sum += Math.abs(x - p.x) + Math.abs(y - p.y);
      }
      dists[(y - b.minY) * width + (x - b.minX)] = sum;
      if (sum < minTotalDist) minTotalDist = sum;
    }
  }
  return { dists, minTotalDist };
}

function markThresholdCells(
  bounds: CoordBounds,
  dists: Int32Array,
  threshold: number,
): { readonly snapshot: VoronoiGridSnapshot; readonly count: number } {
  const owners = new Int16Array(dists.length);
  let count = 0;
  for (let i = 0; i < dists.length; i += 1) {
    if (dists[i]! < threshold) {
      owners[i] = 1;
      count += 1;
    }
  }
  return { snapshot: new VoronoiGridSnapshot(bounds, owners), count };
}

/** Produces bounded safe-region trace frames sweeping distance thresholds up to limit. */
export function traceSafeRegion(
  field: CoordinateField,
  limit: number,
  maxSteps: number,
): readonly ChronalTraceFrame[] {
  const validLimit = assertPositiveInt(limit, 'limit');
  const cap = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const bounds = field.bounds;
  const { dists, minTotalDist } = computeTotalDistGrid(field);
  const sampled = sampleTraceIndices(Math.max(1, validLimit - minTotalDist), cap);
  const exactFinal = countSafeRegionSize(field, validLimit);
  const frames: ChronalTraceFrame[] = [];
  for (let stepIndex = 0; stepIndex < sampled.length; stepIndex += 1) {
    const threshold = minTotalDist >= validLimit ? validLimit : minTotalDist + 1 + sampled[stepIndex]!;
    const marked = markThresholdCells(bounds, dists, threshold);
    frames.push(Object.freeze({
      stepIndex, mode: 'safe-region', revealCount: field.count, totalPoints: field.count, bounds,
      snapshot: marked.snapshot, bestPointId: null, largestFiniteArea: 0,
      safeRegionSize: stepIndex === sampled.length - 1 ? exactFinal : marked.count,
      distanceLimit: threshold, infiniteIds: Object.freeze([]),
    }));
  }
  return Object.freeze(frames);
}
