import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  VoronoiGridSnapshot,
  type ChronalTraceFrame,
  type CoordBounds,
  type CoordPoint,
  type CoordinateField,
} from './types';

export { computeAxisDistances, countSafeRegionSize, traceSafeRegion } from './safeRegion';

export interface VoronoiAnalysis {
  readonly snapshot: VoronoiGridSnapshot;
  readonly areas: readonly number[];
  readonly infiniteIds: readonly number[];
  readonly bestPointId: number;
  readonly largestFiniteArea: number;
}

interface InternalVoronoiResult {
  readonly snapshot: VoronoiGridSnapshot;
  readonly areas: readonly number[];
  readonly infiniteIds: readonly number[];
  readonly bestPointId: number | null;
  readonly largestFiniteArea: number;
}

function findClosestOwner(x: number, y: number, points: readonly CoordPoint[]): number {
  let bestDist = Infinity;
  let owner = -1;
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i]!;
    const dist = Math.abs(x - p.x) + Math.abs(y - p.y);
    if (dist < bestDist) {
      bestDist = dist;
      owner = p.id;
    } else if (dist === bestDist) {
      owner = -1;
    }
  }
  return owner;
}

function selectFiniteWinner(
  points: readonly CoordPoint[],
  areas: readonly number[],
  isInfinite: Uint8Array,
): { readonly infiniteIds: readonly number[]; readonly bestPointId: number | null; readonly largestFiniteArea: number } {
  const infiniteIds: number[] = [];
  let bestPointId: number | null = null;
  let largestFiniteArea = 0;
  for (let i = 0; i < points.length; i += 1) {
    const id = points[i]!.id;
    if (isInfinite[i] === 1) {
      infiniteIds.push(id);
    } else if (areas[i]! > largestFiniteArea) {
      largestFiniteArea = areas[i]!;
      bestPointId = id;
    }
  }
  return { infiniteIds: Object.freeze(infiniteIds), bestPointId, largestFiniteArea };
}

function analyzeVoronoiOnBounds(
  points: readonly CoordPoint[],
  bounds: CoordBounds,
): InternalVoronoiResult {
  const width = bounds.maxX - bounds.minX + 1;
  const height = bounds.maxY - bounds.minY + 1;
  const owners = new Int16Array(width * height);
  const areas = new Array<number>(points.length).fill(0);
  const isInfinite = new Uint8Array(points.length);
  for (let y = bounds.minY; y <= bounds.maxY; y += 1) {
    for (let x = bounds.minX; x <= bounds.maxX; x += 1) {
      const owner = findClosestOwner(x, y, points);
      owners[(y - bounds.minY) * width + (x - bounds.minX)] = owner;
      if (owner < 0) continue;
      areas[owner] = areas[owner]! + 1;
      if (x === bounds.minX || x === bounds.maxX || y === bounds.minY || y === bounds.maxY) {
        isInfinite[owner] = 1;
      }
    }
  }
  const summary = selectFiniteWinner(points, areas, isInfinite);
  return {
    snapshot: new VoronoiGridSnapshot(bounds, owners),
    areas: Object.freeze(areas),
    infiniteIds: summary.infiniteIds,
    bestPointId: summary.bestPointId,
    largestFiniteArea: summary.largestFiniteArea,
  };
}

/** Computes exact Manhattan Voronoi territories on field.bounds and selects largest finite area. */
export function computeVoronoiAnalysis(field: CoordinateField): VoronoiAnalysis {
  const result = analyzeVoronoiOnBounds(field.points, field.bounds);
  if (result.bestPointId === null) {
    throw new RangeError('No finite Voronoi region exists');
  }
  return Object.freeze({
    snapshot: result.snapshot,
    areas: result.areas,
    infiniteIds: result.infiniteIds,
    bestPointId: result.bestPointId,
    largestFiniteArea: result.largestFiniteArea,
  });
}

/** Produces bounded progressive Voronoi trace frames across coordinate reveals. */
export function traceVoronoi(field: CoordinateField, maxSteps: number): readonly ChronalTraceFrame[] {
  const cap = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const bounds = field.bounds;
  const indices = sampleTraceIndices(field.count, cap);
  const frames: ChronalTraceFrame[] = [];
  for (let stepIndex = 0; stepIndex < indices.length; stepIndex += 1) {
    const revealCount = indices[stepIndex]! + 1;
    const analysis = analyzeVoronoiOnBounds(field.points.slice(0, revealCount), bounds);
    frames.push(Object.freeze({
      stepIndex, mode: 'voronoi', revealCount, totalPoints: field.count, bounds,
      snapshot: analysis.snapshot, bestPointId: analysis.bestPointId,
      largestFiniteArea: analysis.largestFiniteArea, safeRegionSize: 0,
      distanceLimit: null, infiniteIds: analysis.infiniteIds,
    }));
  }
  return Object.freeze(frames);
}
