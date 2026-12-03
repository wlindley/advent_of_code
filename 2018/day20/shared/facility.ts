import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import type { FacilityPolicy } from './policy';
import {
  COORD_BIAS, COORD_STRIDE, DIR_E, DIR_N, DIR_S, DIR_W,
  FacilityMap, RouteRegex, type FacilityTraceFrame,
} from './types';

interface StepDelta { readonly dx: number; readonly dy: number; readonly bit: number; readonly opposite: number; }
interface BranchFrame { readonly starts: Set<number>; readonly ends: Set<number>; }

const MOVES: Record<string, StepDelta> = {
  N: { dx: 0, dy: -1, bit: DIR_N, opposite: DIR_S },
  E: { dx: 1, dy: 0, bit: DIR_E, opposite: DIR_W },
  S: { dx: 0, dy: 1, bit: DIR_S, opposite: DIR_N },
  W: { dx: -1, dy: 0, bit: DIR_W, opposite: DIR_E },
};

/** Packs `(x, y)` world coordinates into a unique non-negative safe integer. */
export function packCoord(x: number, y: number): number {
  return (y + COORD_BIAS) * COORD_STRIDE + (x + COORD_BIAS);
}

/** Unpacks the `x` coordinate from a packed room key. */
export function unpackX(packed: number): number {
  return (packed % COORD_STRIDE) - COORD_BIAS;
}

/** Unpacks the `y` coordinate from a packed room key. */
export function unpackY(packed: number): number {
  return Math.floor(packed / COORD_STRIDE) - COORD_BIAS;
}

function stepPositions(current: Set<number>, doors: Map<number, number>, move: StepDelta): Set<number> {
  const next = new Set<number>();
  for (const packed of current) {
    const q = packCoord(unpackX(packed) + move.dx, unpackY(packed) + move.dy);
    doors.set(packed, doors.get(packed)! | move.bit);
    const prevQ = doors.get(q);
    doors.set(q, (prevQ === undefined ? 0 : prevQ) | move.opposite);
    next.add(q);
  }
  return next;
}

function mergeInto(target: Set<number>, source: Set<number>): void {
  for (const pos of source) target.add(pos);
}

function traceDoorGraph(body: string): Map<number, number> {
  const origin = packCoord(0, 0);
  const doors = new Map<number, number>([[origin, 0]]);
  let current = new Set<number>([origin]);
  const stack: BranchFrame[] = [];
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i]!;
    if (ch === '(') {
      stack.push({ starts: new Set(current), ends: new Set() });
    } else if (ch === '|') {
      const top = stack[stack.length - 1]!;
      mergeInto(top.ends, current);
      current = new Set(top.starts);
    } else if (ch === ')') {
      const top = stack.pop()!;
      mergeInto(top.ends, current);
      current = top.ends;
    } else {
      current = stepPositions(current, doors, MOVES[ch]!);
    }
  }
  return doors;
}

function computeBfsDistances(doors: Uint8Array, width: number, height: number, originX: number, originY: number): Int32Array {
  const size = width * height;
  const distances = new Int32Array(size).fill(-1);
  const queue = new Int32Array(size);
  const start = originY * width + originX;
  distances[start] = 0;
  let head = 0;
  let tail = 1;
  queue[0] = start;
  const offsets = [-width, 1, width, -1] as const;
  const bits = [DIR_N, DIR_E, DIR_S, DIR_W] as const;
  while (head < tail) {
    const idx = queue[head++]!;
    const dist = distances[idx]! + 1;
    const mask = doors[idx]!;
    for (let d = 0; d < 4; d += 1) {
      if ((mask & bits[d]!) === 0) continue;
      const nextIdx = idx + offsets[d]!;
      if (distances[nextIdx] !== -1) continue;
      distances[nextIdx] = dist;
      queue[tail++] = nextIdx;
    }
  }
  return distances;
}

/** Builds a compact dense `FacilityMap` and computes exact shortest-path distances from `(0, 0)`. */
export function buildFacilityMap(route: RouteRegex): FacilityMap {
  const sparseDoors = traceDoorGraph(route.body);
  let minX = 0, maxX = 0, minY = 0, maxY = 0;
  for (const packed of sparseDoors.keys()) {
    const x = unpackX(packed);
    const y = unpackY(packed);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const width = maxX - minX + 1;
  const height = maxY - minY + 1;
  const denseDoors = new Uint8Array(width * height);
  for (const [packed, mask] of sparseDoors) {
    denseDoors[(unpackY(packed) - minY) * width + (unpackX(packed) - minX)] = mask;
  }
  const distances = computeBfsDistances(denseDoors, width, height, 0 - minX, 0 - minY);
  return new FacilityMap(minX, minY, width, height, denseDoors, distances);
}

function buildDistancePrefixes(map: FacilityMap, maxDist: number, threshold: number) {
  const counts = new Int32Array(maxDist + 1);
  const distances = map.extractDistancesCopy();
  for (let i = 0; i < distances.length; i += 1) {
    const d = distances[i]!;
    if (d >= 0) counts[d]! += 1;
  }
  const reachedPrefix = new Int32Array(maxDist + 1);
  const distantPrefix = new Int32Array(maxDist + 1);
  let reached = 0, distant = 0;
  for (let d = 0; d <= maxDist; d += 1) {
    const c = counts[d]!;
    reached += c;
    if (d >= threshold) distant += c;
    reachedPrefix[d] = reached;
    distantPrefix[d] = distant;
  }
  return { reachedPrefix, distantPrefix };
}

/** Emits a bounded sequence of BFS wave-expansion frames across `[0, maxDistance]`. */
export function traceFacilityWave(
  map: FacilityMap,
  policy: FacilityPolicy,
  maxSteps: number,
): readonly FacilityTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const maxDist = map.maxDistance;
  const { reachedPrefix, distantPrefix } = buildDistancePrefixes(map, maxDist, policy.threshold);
  const sampled = sampleTraceIndices(maxDist + 1, limit);
  return sampled.map((waveDist, stepIndex) => ({
    stepIndex,
    totalSteps: sampled.length,
    mode: policy.mode,
    waveDist,
    maxDistance: maxDist,
    reachedRooms: reachedPrefix[waveDist]!,
    distantRoomsCount: distantPrefix[waveDist]!,
    threshold: policy.threshold,
  }));
}
