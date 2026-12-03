/** Reusable generation-stamped scratch buffers for zero-allocation BFS pathfinding. */
export class BfsScratch {
  readonly inRangeStamp: Int32Array;
  readonly visitedStamp: Int32Array;
  readonly dist: Int32Array;
  readonly queue: Int32Array;
  stamp = 0;
  bestDist = 0;

  constructor(cellCount: number) {
    this.inRangeStamp = new Int32Array(cellCount);
    this.visitedStamp = new Int32Array(cellCount);
    this.dist = new Int32Array(cellCount);
    this.queue = new Int32Array(cellCount);
  }
}

function stampInRangeCells(
  walls: Uint8Array,
  unitAt: Int32Array,
  dirs: readonly number[],
  enemyCells: readonly number[],
  scratch: BfsScratch,
  mark: number,
): boolean {
  let hasTarget = false;
  const { inRangeStamp } = scratch;
  for (let i = 0; i < enemyCells.length; i += 1) {
    const ec = enemyCells[i]!;
    for (let j = 0; j < 4; j += 1) {
      const n = ec + dirs[j]!;
      if (walls[n] === 0 && unitAt[n] === -1) {
        inRangeStamp[n] = mark;
        hasTarget = true;
      }
    }
  }
  return hasTarget;
}

function searchNearestTarget(
  walls: Uint8Array,
  unitAt: Int32Array,
  dirs: readonly number[],
  startCell: number,
  inRangeMark: number,
  scratch: BfsScratch,
): number {
  const mark = ++scratch.stamp;
  const { visitedStamp, dist, queue, inRangeStamp } = scratch;
  visitedStamp[startCell] = mark;
  dist[startCell] = 0;
  queue[0] = startCell;
  let bestDist = 0x7fffffff;
  let bestTarget = 0x7fffffff;
  for (let head = 0, tail = 1; head < tail && dist[queue[head]!]! < bestDist; head += 1) {
    const u = queue[head]!;
    const nextDist = dist[u]! + 1;
    for (let i = 0; i < 4; i += 1) {
      const v = u + dirs[i]!;
      if (walls[v] !== 0 || unitAt[v] !== -1 || visitedStamp[v] === mark) continue;
      visitedStamp[v] = mark;
      dist[v] = nextDist;
      if (inRangeStamp[v] === inRangeMark) {
        bestDist = nextDist;
        if (v < bestTarget) bestTarget = v;
      }
      queue[tail++] = v;
    }
  }
  scratch.bestDist = bestDist;
  return bestTarget;
}

function findReverseFirstStep(
  walls: Uint8Array,
  unitAt: Int32Array,
  dirs: readonly number[],
  startCell: number,
  targetCell: number,
  targetDist: number,
  scratch: BfsScratch,
): number {
  const mark = ++scratch.stamp;
  const { visitedStamp, dist, queue } = scratch;
  visitedStamp[targetCell] = mark;
  dist[targetCell] = 0;
  queue[0] = targetCell;
  const maxExpand = targetDist - 1;
  for (let head = 0, tail = 1; dist[queue[head]!]! < maxExpand; head += 1) {
    const u = queue[head]!;
    const nextDist = dist[u]! + 1;
    for (let i = 0; i < 4; i += 1) {
      const v = u + dirs[i]!;
      if (walls[v] !== 0 || unitAt[v] !== -1 || visitedStamp[v] === mark) continue;
      visitedStamp[v] = mark;
      dist[v] = nextDist;
      queue[tail++] = v;
    }
  }
  let chosen = -1;
  for (let i = 3; i >= 0; i -= 1) {
    const n = startCell + dirs[i]!;
    if (visitedStamp[n] === mark && dist[n] === maxExpand) chosen = n;
  }
  return chosen;
}

/**
 * Finds the reading-order next cell from `startCell` toward the nearest reachable
 * open square adjacent to any cell in `enemyCells`, or `-1` if none is reachable.
 */
export function findNextStep(
  walls: Uint8Array,
  unitAt: Int32Array,
  stride: number,
  startCell: number,
  enemyCells: readonly number[],
  scratch: BfsScratch,
): number {
  const dirs = [-stride, -1, 1, stride];
  const inRangeMark = ++scratch.stamp;
  if (!stampInRangeCells(walls, unitAt, dirs, enemyCells, scratch, inRangeMark)) return -1;
  const bestTarget = searchNearestTarget(walls, unitAt, dirs, startCell, inRangeMark, scratch);
  if (bestTarget === 0x7fffffff) return -1;
  return findReverseFirstStep(walls, unitAt, dirs, startCell, bestTarget, scratch.bestDist, scratch);
}
