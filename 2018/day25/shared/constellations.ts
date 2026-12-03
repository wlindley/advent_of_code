import { DisjointSet, sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  CONSTELLATION_MAX_DIST,
  type ConstellationResult,
  type ConstellationTraceFrame,
  type MergeEdge,
  type Point4D,
} from './types';

/** Computes 4D Manhattan (L1) distance between two spacetime points. */
export function manhattan4D(a: Point4D, b: Point4D): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) + Math.abs(a.t - b.t);
}

/** Maps DisjointSet root indices to deterministic sequential constellation IDs `0..k-1`. */
export function assignComponentIds(dsu: DisjointSet, count: number): readonly number[] {
  const rootToId = new Map<number, number>();
  const ids = new Array<number>(count);
  let nextId = 0;
  for (let i = 0; i < count; i += 1) {
    const root = dsu.find(i);
    let id = rootToId.get(root);
    if (id === undefined) {
      id = nextId;
      nextId += 1;
      rootToId.set(root, id);
    }
    ids[i] = id;
  }
  return Object.freeze(ids);
}

/** Clusters 4D spacetime points into constellations connected by Manhattan distance `<= 3`. */
export function clusterConstellations(points: readonly Point4D[]): ConstellationResult {
  if (points.length === 0) {
    throw new Error('At least one 4D point is required to cluster constellations.');
  }
  const dsu = new DisjointSet(points.length);
  const edges: MergeEdge[] = [];
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i]!;
    for (let j = i + 1; j < points.length; j += 1) {
      const dist = manhattan4D(a, points[j]!);
      if (dist <= CONSTELLATION_MAX_DIST && dsu.union(i, j)) {
        edges.push(Object.freeze({ from: i, to: j, dist }));
      }
    }
  }
  return Object.freeze({
    count: dsu.componentCount,
    componentIds: assignComponentIds(dsu, points.length),
    edges: Object.freeze(edges),
    largestSize: Math.max(...dsu.componentSizes()),
  });
}

function formatTraceSummary(
  edgeCount: number,
  constellationCount: number,
  lastMergedEdge: MergeEdge | null,
): string {
  if (lastMergedEdge === null) {
    return `Initial: ${constellationCount} isolated stars`;
  }
  return `Link #${edgeCount}: #${lastMergedEdge.from}-#${lastMergedEdge.to} (d=${lastMergedEdge.dist}) -> ${constellationCount} constellations`;
}

/** Generates a bounded sequence of clustering snapshots by replaying spanning-forest merges. */
export function traceConstellations(
  points: readonly Point4D[],
  maxSteps: number,
): readonly ConstellationTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const result = clusterConstellations(points);
  const sampled = new Set(sampleTraceIndices(result.edges.length + 1, limit));
  const dsu = new DisjointSet(points.length);
  const frames: ConstellationTraceFrame[] = [];

  for (let edgeCount = 0; edgeCount <= result.edges.length; edgeCount += 1) {
    const lastMergedEdge = edgeCount > 0 ? result.edges[edgeCount - 1]! : null;
    if (lastMergedEdge !== null) {
      dsu.union(lastMergedEdge.from, lastMergedEdge.to);
    }
    if (!sampled.has(edgeCount)) continue;
    frames.push(
      Object.freeze({
        step: frames.length,
        totalSteps: sampled.size,
        points,
        edges: Object.freeze(result.edges.slice(0, edgeCount)),
        componentIds: assignComponentIds(dsu, points.length),
        constellationCount: dsu.componentCount,
        lastMergedEdge,
        summary: formatTraceSummary(edgeCount, dsu.componentCount, lastMergedEdge),
      }),
    );
  }
  return Object.freeze(frames);
}
