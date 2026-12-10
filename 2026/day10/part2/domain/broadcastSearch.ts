import { DIRECTIONS, type Direction, type IceRegion } from '../../shared';
import { buildPairTable, extractIsolatedSubMazes, type SubMaze } from './subMaze';

interface PairEntry {
  readonly i: number;
  readonly j: number;
  readonly nb: number;
  readonly table: Int32Array;
}

interface MultiNode {
  readonly key: string;
  readonly pos: readonly number[];
  readonly g: number;
  readonly prev: string;
  readonly dir: number;
}

function solveSingleMaze(m: SubMaze): readonly Direction[] {
  const dirs: Direction[] = [];
  let cur = m.start;
  while (cur !== m.goal) {
    const targetDist = m.distToGoal[cur]! - 1;
    let chosen = 3;
    for (let d = 0; d < 3; d += 1) {
      if (m.distToGoal[m.next[d]![cur]!] === targetDist) { chosen = d; break; }
    }
    dirs.push(DIRECTIONS[chosen]!);
    cur = m.next[chosen]![cur]!;
  }
  return Object.freeze(dirs);
}

function pushPairBucket(
  buckets: number[][], f: number, key: number, g: number, par: number, dir: number,
): void {
  while (buckets.length <= f) buckets.push([]);
  buckets[f]!.push(key, g, par, dir);
}

function reconstructPairPath(
  parent: Int32Array, pdir: Uint8Array, goalKey: number, startKey: number,
): readonly Direction[] {
  const dirs: Direction[] = [];
  for (let cur = goalKey; cur !== startKey; cur = parent[cur]!) {
    dirs.push(DIRECTIONS[pdir[cur]!]!);
  }
  return Object.freeze(dirs.reverse());
}

function solvePairBroadcast(a: SubMaze, b: SubMaze): readonly Direction[] {
  const nb = b.cells.length, total = a.cells.length * nb;
  const closed = new Uint8Array(total), parent = new Int32Array(total).fill(-1), pdir = new Uint8Array(total);
  const startKey = a.start * nb + b.start, goalKey = a.goal * nb + b.goal;
  const buckets: number[][] = [];
  pushPairBucket(buckets, Math.max(a.distToGoal[a.start]!, b.distToGoal[b.start]!), startKey, 0, -1, 0);
  for (let f = 0; f < buckets.length; ) {
    const bkt = buckets[f]!;
    if (bkt.length === 0) { f += 1; continue; }
    const dir = bkt.pop()!, par = bkt.pop()!, g = bkt.pop()!, cur = bkt.pop()!;
    if (closed[cur] !== 0) continue;
    closed[cur] = 1; parent[cur] = par; pdir[cur] = dir;
    if (cur === goalKey) return reconstructPairPath(parent, pdir, goalKey, startKey);
    const u = Math.floor(cur / nb), v = cur % nb;
    for (let d = 0; d < 4; d += 1) {
      const nu = a.next[d]![u]!, nv = b.next[d]![v]!, nk = nu * nb + nv;
      if (closed[nk] === 0) pushPairBucket(buckets, g + 1 + Math.max(a.distToGoal[nu]!, b.distToGoal[nv]!), nk, g + 1, cur, d);
    }
  }
  throw new Error('No broadcast sequence can shelter all robots');
}

function buildPairEntries(mazes: readonly SubMaze[]): readonly PairEntry[] {
  const pairs: PairEntry[] = [];
  for (let i = 0; i < mazes.length; i += 1) {
    for (let j = i + 1; j < mazes.length; j += 1) {
      pairs.push({ i, j, nb: mazes[j]!.cells.length, table: buildPairTable(mazes[i]!, mazes[j]!) });
    }
  }
  return pairs;
}

function evalPairHeuristic(pos: readonly number[], pairs: readonly PairEntry[]): number {
  let maxH = 0;
  for (let p = 0; p < pairs.length; p += 1) {
    const pr = pairs[p]!;
    const v = pr.table[pos[pr.i]! * pr.nb + pos[pr.j]!]!;
    if (v < 0) return -1;
    if (v > maxH) maxH = v;
  }
  return maxH;
}

function pushMultiIfReachable(buckets: MultiNode[][], node: MultiNode, h: number): void {
  if (h < 0) return;
  const f = node.g + h;
  while (buckets.length <= f) buckets.push([]);
  buckets[f]!.push(node);
}

function reconstructMultiPath(
  parentMap: ReadonlyMap<string, { prev: string; dir: number }>, goalKey: string, startKey: string,
): readonly Direction[] {
  const dirs: Direction[] = [];
  for (let cur = goalKey; cur !== startKey; ) {
    const step = parentMap.get(cur)!;
    dirs.push(DIRECTIONS[step.dir]!);
    cur = step.prev;
  }
  return Object.freeze(dirs.reverse());
}

function solveMultiBroadcast(mazes: readonly SubMaze[]): readonly Direction[] {
  const pairs = buildPairEntries(mazes);
  const startPos = mazes.map((m) => m.start), goalKey = mazes.map((m) => m.goal).join(',');
  const startKey = startPos.join(',');
  const closed = new Set<string>(), parentMap = new Map<string, { prev: string; dir: number }>();
  const buckets: MultiNode[][] = [];
  pushMultiIfReachable(buckets, { key: startKey, pos: startPos, g: 0, prev: '', dir: 0 }, evalPairHeuristic(startPos, pairs));
  for (let f = 0; f < buckets.length; ) {
    const bkt = buckets[f]!;
    if (bkt.length === 0) { f += 1; continue; }
    const node = bkt.pop()!;
    if (closed.has(node.key)) continue;
    closed.add(node.key); parentMap.set(node.key, { prev: node.prev, dir: node.dir });
    if (node.key === goalKey) return reconstructMultiPath(parentMap, goalKey, startKey);
    for (let d = 0; d < 4; d += 1) {
      const nxt = mazes.map((m, i) => m.next[d]![node.pos[i]!]!), nk = nxt.join(',');
      if (!closed.has(nk)) {
        pushMultiIfReachable(buckets, { key: nk, pos: nxt, g: node.g + 1, prev: node.key, dir: d }, evalPairHeuristic(nxt, pairs));
      }
    }
  }
  throw new Error('No broadcast sequence can shelter all robots');
}

/** Finds an optimal simultaneous broadcast sequence placing every robot onto a shelter. */
export function findOptimalBroadcast(region: IceRegion): readonly Direction[] {
  const mazes = extractIsolatedSubMazes(region);
  if (mazes.length === 1) return solveSingleMaze(mazes[0]!);
  if (mazes.length === 2) return solvePairBroadcast(mazes[0]!, mazes[1]!);
  return solveMultiBroadcast(mazes);
}
