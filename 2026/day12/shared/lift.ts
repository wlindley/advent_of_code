import {
  assertCenterPortalInvariant,
  buildRoomConnectivity,
  centerNodeCoords,
  portalNodeId,
  runPortalDijkstra,
} from './portalGraph';
import {
  ALL_SIDES,
  type PathSegment,
  type PortalDistances,
  type PortalSide,
  type RoomSpec,
} from './types';

function collectNodeChain(prev: Int32Array, endNode: number): readonly number[] {
  const chain: number[] = [];
  for (let cur = endNode; cur !== -1; cur = prev[cur]!) {
    chain.push(cur);
  }
  chain.reverse();
  return chain;
}

function buildPathSegments(
  chain: readonly number[],
  dist: readonly (bigint | null)[],
  n: number,
): readonly PathSegment[] {
  const segments: PathSegment[] = [];
  for (let i = 0; i < chain.length; i += 2) {
    const inNode = chain[i]!;
    const outNode = chain[i + 1]!;
    const cell = inNode >>> 2;
    segments.push(
      Object.freeze({
        row: Math.floor(cell / n),
        col: cell % n,
        entrySide: (inNode & 3) as PortalSide,
        exitSide: (outNode & 3) as PortalSide,
        cost: dist[outNode]! - dist[inNode]!,
      }),
    );
  }
  return Object.freeze(segments);
}

/** Verifies center-portal isolation and lifts pairwise 4-portal shortest distances up one level. */
export function liftRoomPortals(
  room: RoomSpec,
  childPortals: Readonly<Record<string, PortalDistances>>,
  n: number,
): PortalDistances {
  const dsu = buildRoomConnectivity(room, childPortals, n);
  assertCenterPortalInvariant(dsu, n);
  const coords = centerNodeCoords(n);
  const centerNodes = ALL_SIDES.map((s) => portalNodeId(coords[s]![0], coords[s]![1], s, n));
  const matrix = new Array<bigint | null>(16).fill(null);

  for (let a = 0; a < 4; a += 1) {
    matrix[a * 4 + a] = 0n;
    const rootA = dsu.find(centerNodes[a]!);
    let needSearch = false;
    for (let b = a + 1; b < 4; b += 1) {
      if (dsu.find(centerNodes[b]!) === rootA) needSearch = true;
    }
    if (!needSearch) continue;
    const { dist } = runPortalDijkstra(room, childPortals, n, centerNodes[a]!);
    for (let b = a + 1; b < 4; b += 1) {
      const val = dist[centerNodes[b]!]!;
      matrix[a * 4 + b] = val;
      matrix[b * 4 + a] = val;
    }
  }
  return Object.freeze(matrix);
}

/** Reconstructs the sequence of subroom traversals along the shortest center-portal path. */
export function reconstructRoomPath(
  room: RoomSpec,
  childPortals: Readonly<Record<string, PortalDistances>>,
  n: number,
  entrySide: PortalSide,
  exitSide: PortalSide,
): readonly PathSegment[] {
  const coords = centerNodeCoords(n);
  const startNode = portalNodeId(coords[entrySide]![0], coords[entrySide]![1], entrySide, n);
  const endNode = portalNodeId(coords[exitSide]![0], coords[exitSide]![1], exitSide, n);
  if (startNode === endNode) {
    const cell = startNode >>> 2;
    return Object.freeze([
      Object.freeze({ row: Math.floor(cell / n), col: cell % n, entrySide, exitSide, cost: 0n }),
    ]);
  }
  const { dist, prev } = runPortalDijkstra(room, childPortals, n, startNode);
  if (dist[endNode] === null) {
    throw new Error(`No path between portals ${entrySide} and ${exitSide}`);
  }
  return buildPathSegments(collectNodeChain(prev, endNode), dist, n);
}
