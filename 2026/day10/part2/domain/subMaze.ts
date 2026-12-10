import { DIRECTIONS, type IceRegion } from '../../shared';

/** Compact isolated single-robot component state space for broadcast synchronization. */
export interface SubMaze {
  readonly cells: readonly number[];
  readonly start: number;
  readonly goal: number;
  readonly next: readonly Int32Array[];
  readonly prev: readonly (readonly (readonly number[])[])[];
  readonly distToGoal: Int32Array;
}

function bfsSingleComponent(region: IceRegion, startCell: number, robotSet: ReadonlySet<number>): {
  cells: number[]; localOf: Int32Array; goal: number;
} {
  const cells = [startCell];
  const localOf = new Int32Array(region.cellCount).fill(-1);
  localOf[startCell] = 0;
  let goal = -1, shelterCount = 0;
  for (let head = 0; head < cells.length; head += 1) {
    const u = cells[head]!;
    if (u !== startCell && robotSet.has(u)) {
      throw new Error('Robots must occupy isolated components for broadcast routing');
    }
    if (region.cells[u] === 'S') { goal = head; shelterCount += 1; }
    for (const dir of DIRECTIONS) {
      const v = region.stepFrom(u, dir);
      if (localOf[v] === -1) { localOf[v] = cells.length; cells.push(v); }
    }
  }
  if (shelterCount !== 1) {
    throw new Error(`Each robot component must contain exactly one shelter (found ${shelterCount})`);
  }
  return { cells, localOf, goal };
}

function buildTransitionsAndGoalDist(
  region: IceRegion, cells: readonly number[], localOf: Int32Array, goal: number,
): { next: Int32Array[]; prev: number[][][]; distToGoal: Int32Array } {
  const n = cells.length;
  const next = Array.from({ length: 4 }, () => new Int32Array(n));
  const prev = Array.from({ length: 4 }, () => Array.from({ length: n }, () => [] as number[]));
  for (let d = 0; d < 4; d += 1) {
    for (let i = 0; i < n; i += 1) {
      const j = localOf[region.stepFrom(cells[i]!, DIRECTIONS[d]!)]!;
      next[d]![i] = j;
      prev[d]![j]!.push(i);
    }
  }
  const distToGoal = new Int32Array(n).fill(-1);
  const queue = new Int32Array(n);
  distToGoal[goal] = 0; queue[0] = goal;
  for (let head = 0, tail = 1; head < tail; head += 1) {
    const u = queue[head]!, nd = distToGoal[u]! + 1;
    for (let d = 0; d < 4; d += 1) {
      for (const p of prev[d]![u]!) {
        if (distToGoal[p] === -1) { distToGoal[p] = nd; queue[tail] = p; tail += 1; }
      }
    }
  }
  return { next, prev, distToGoal };
}

/** Extracts isolated single-robot, single-shelter component automata for a region. */
export function extractIsolatedSubMazes(region: IceRegion): readonly SubMaze[] {
  const robotSet = new Set(region.robots);
  const out = region.robots.map((startCell) => {
    const { cells, localOf, goal } = bfsSingleComponent(region, startCell, robotSet);
    const { next, prev, distToGoal } = buildTransitionsAndGoalDist(region, cells, localOf, goal);
    return Object.freeze({ cells: Object.freeze(cells), start: 0, goal, next, prev, distToGoal });
  });
  return Object.freeze(out);
}

/** Backward product BFS table of exact 2-robot simultaneous broadcast distances (`-1` if unreachable). */
export function buildPairTable(a: SubMaze, b: SubMaze): Int32Array {
  const na = a.cells.length, nb = b.cells.length;
  const dist = new Int32Array(na * nb).fill(-1);
  const queue = new Int32Array(na * nb);
  const goalKey = a.goal * nb + b.goal;
  dist[goalKey] = 0; queue[0] = goalKey;
  for (let head = 0, tail = 1; head < tail; head += 1) {
    const cur = queue[head]!, u = Math.floor(cur / nb), v = cur % nb, nd = dist[cur]! + 1;
    for (let d = 0; d < 4; d += 1) {
      for (const pu of a.prev[d]![u]!) {
        const base = pu * nb;
        for (const pv of b.prev[d]![v]!) {
          const nk = base + pv;
          if (dist[nk] === -1) { dist[nk] = nd; queue[tail] = nk; tail += 1; }
        }
      }
    }
  }
  return dist;
}
