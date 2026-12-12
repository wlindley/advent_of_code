import { DisjointSet, MinHeap } from '../../../shared/core';
import {
  ALL_SIDES,
  OPPOSITE_SIDE,
  SIDE_DC,
  SIDE_DR,
  SIDE_E,
  SIDE_N,
  SIDE_S,
  SIDE_W,
  type PortalDistances,
  type PortalSide,
  type RoomSpec,
} from './types';

export interface HeapEntry {
  readonly node: number;
  readonly dist: bigint;
}

export interface DijkstraResult {
  readonly dist: (bigint | null)[];
  readonly prev: Int32Array;
}

interface OuterPortalEntry {
  readonly node: number;
  readonly isCenter: boolean;
}

function compareHeapEntry(a: HeapEntry, b: HeapEntry): number {
  return a.dist < b.dist ? -1 : 1;
}

export function portalNodeId(row: number, col: number, side: PortalSide, n: number): number {
  return (row * n + col) * 4 + side;
}

export function centerNodeCoords(n: number): readonly (readonly [number, number])[] {
  const mid = (n - 1) >> 1;
  return [
    [0, mid],
    [n - 1, mid],
    [mid, 0],
    [mid, n - 1],
  ];
}

function outerPortalEntries(n: number): readonly OuterPortalEntry[] {
  const mid = (n - 1) >> 1;
  const entries: OuterPortalEntry[] = [];
  for (let i = 0; i < n; i += 1) {
    const isCenter = i === mid;
    entries.push(
      { node: portalNodeId(0, i, SIDE_N, n), isCenter },
      { node: portalNodeId(n - 1, i, SIDE_S, n), isCenter },
      { node: portalNodeId(i, 0, SIDE_W, n), isCenter },
      { node: portalNodeId(i, n - 1, SIDE_E, n), isCenter },
    );
  }
  return entries;
}

function unionSubroomPortals(
  dsu: DisjointSet,
  row: number,
  col: number,
  n: number,
  portals: PortalDistances,
): void {
  for (let s1 = 0; s1 < 4; s1 += 1) {
    for (let s2 = s1 + 1; s2 < 4; s2 += 1) {
      if (portals[s1 * 4 + s2] !== null) {
        dsu.union(
          portalNodeId(row, col, s1 as PortalSide, n),
          portalNodeId(row, col, s2 as PortalSide, n),
        );
      }
    }
  }
}

/** Builds a disjoint-set forest over all 4*N^2 portals within one recursive room. */
export function buildRoomConnectivity(
  room: RoomSpec,
  childPortals: Readonly<Record<string, PortalDistances>>,
  n: number,
): DisjointSet {
  const dsu = new DisjointSet(4 * n * n);
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      unionSubroomPortals(dsu, r, c, n, childPortals[room.recursiveGrid[r]![c]!]!);
      if (r + 1 < n) dsu.union(portalNodeId(r, c, SIDE_S, n), portalNodeId(r + 1, c, SIDE_N, n));
      if (c + 1 < n) dsu.union(portalNodeId(r, c, SIDE_E, n), portalNodeId(r, c + 1, SIDE_W, n));
    }
  }
  return dsu;
}

/** Verifies no non-center outer portal shares a component with any other outer portal. */
export function assertCenterPortalInvariant(dsu: DisjointSet, n: number): void {
  const seenRoots = new Map<number, boolean>();
  for (const entry of outerPortalEntries(n)) {
    const root = dsu.find(entry.node);
    const prev = seenRoots.get(root);
    if (prev === undefined) {
      seenRoots.set(root, entry.isCenter);
    } else if (!entry.isCenter || !prev) {
      throw new Error('Non-center outer portal connectivity is not supported');
    }
  }
}

function relaxEdge(
  dist: (bigint | null)[],
  prev: Int32Array,
  heap: MinHeap<HeapEntry>,
  nextNode: number,
  candDist: bigint,
  fromNode: number,
): void {
  const current = dist[nextNode]!;
  if (current === null || candDist < current) {
    dist[nextNode] = candDist;
    prev[nextNode] = fromNode;
    heap.push({ node: nextNode, dist: candDist });
  }
}

function expandPortalNeighbors(
  room: RoomSpec,
  childPortals: Readonly<Record<string, PortalDistances>>,
  n: number,
  entry: HeapEntry,
  dist: (bigint | null)[],
  prev: Int32Array,
  heap: MinHeap<HeapEntry>,
): void {
  const cell = entry.node >>> 2;
  const side = (entry.node & 3) as PortalSide;
  const row = Math.floor(cell / n);
  const col = cell % n;
  const portals = childPortals[room.recursiveGrid[row]![col]!]!;

  for (const nextSide of ALL_SIDES) {
    const weight = portals[side * 4 + nextSide]!;
    if (nextSide !== side && weight !== null) {
      relaxEdge(dist, prev, heap, portalNodeId(row, col, nextSide, n), entry.dist + weight, entry.node);
    }
  }
  const nr = row + SIDE_DR[side]!;
  const nc = col + SIDE_DC[side]!;
  if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
    relaxEdge(dist, prev, heap, portalNodeId(nr, nc, OPPOSITE_SIDE[side]!, n), entry.dist + 1n, entry.node);
  }
}

/** Runs BigInt Dijkstra from `startNode` across one recursive room's subroom portal graph. */
export function runPortalDijkstra(
  room: RoomSpec,
  childPortals: Readonly<Record<string, PortalDistances>>,
  n: number,
  startNode: number,
): DijkstraResult {
  const dist = new Array<bigint | null>(4 * n * n).fill(null);
  const prev = new Int32Array(4 * n * n).fill(-1);
  const heap = new MinHeap<HeapEntry>(compareHeapEntry);
  dist[startNode] = 0n;
  heap.push({ node: startNode, dist: 0n });

  while (!heap.isEmpty) {
    const entry = heap.pop()!;
    if (dist[entry.node] !== entry.dist) continue;
    expandPortalNeighbors(room, childPortals, n, entry, dist, prev, heap);
  }
  return { dist, prev };
}
