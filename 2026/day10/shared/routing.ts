import type { IceRegion } from './region';
import { DIRECTIONS, type Direction, type RegionPlan, type RobotFrame } from './types';

export const UNREACHABLE_COST = 1_000_000_000;

const DELTA_KEY_TO_DIR: Readonly<Record<string, Direction>> = Object.freeze({
  '-1,0': 'U',
  '1,0': 'D',
  '0,-1': 'L',
  '0,1': 'R',
});

/** Computes single-source shortest path distances across walkable tiles (`-1` if unreachable). */
export function bfsDistancesFrom(region: IceRegion, startIdx: number): Int32Array {
  const dist = new Int32Array(region.cellCount).fill(-1);
  const queue = new Int32Array(region.cellCount);
  dist[startIdx] = 0;
  queue[0] = startIdx;
  for (let head = 0, tail = 1; head < tail; head += 1) {
    const u = queue[head]!;
    const nextDist = dist[u]! + 1;
    for (const dir of DIRECTIONS) {
      const v = region.stepFrom(u, dir);
      if (dist[v] === -1) {
        dist[v] = nextDist;
        queue[tail] = v;
        tail += 1;
      }
    }
  }
  return dist;
}

function augmentHungarianRow(
  rowIdx: number, M: number, costMatrix: readonly (readonly number[])[],
  u: Float64Array, v: Float64Array, p: Int32Array,
): void {
  p[0] = rowIdx + 1;
  let j0 = 0;
  const minv = new Float64Array(M + 1).fill(Infinity);
  const way = new Int32Array(M + 1);
  const used = new Uint8Array(M + 1);
  do {
    used[j0] = 1;
    const i0 = p[j0]!;
    let delta = Infinity, j1 = 0;
    for (let j = 1; j <= M; j += 1) {
      if (used[j] !== 0) continue;
      const cur = costMatrix[i0 - 1]![j - 1]! - u[i0]! - v[j]!;
      if (cur < minv[j]!) { minv[j] = cur; way[j] = j0; }
      if (minv[j]! < delta) { delta = minv[j]!; j1 = j; }
    }
    for (let j = 0; j <= M; j += 1) {
      if (used[j] !== 0) { u[p[j]!]! += delta; v[j]! -= delta; }
      else minv[j]! -= delta;
    }
    j0 = j1;
  } while (p[j0] !== 0);
  do { const j1 = way[j0]!; p[j0] = p[j1]!; j0 = j1; } while (j0 !== 0);
}

/** Hungarian algorithm for minimum-cost K x M assignment (`K <= M`). */
export function solveMinCostAssignment(
  costMatrix: readonly (readonly number[])[],
): { readonly totalCost: number; readonly assignment: readonly number[] } {
  const K = costMatrix.length;
  const M = costMatrix[0]!.length;
  const u = new Float64Array(K + 1), v = new Float64Array(M + 1), p = new Int32Array(M + 1);
  for (let i = 0; i < K; i += 1) augmentHungarianRow(i, M, costMatrix, u, v, p);
  const totalCost = Math.round(-v[0]!);
  if (totalCost >= UNREACHABLE_COST) throw new Error('No feasible robot-to-shelter assignment exists');
  const assignment = new Array<number>(K);
  for (let j = 1; j <= M; j += 1) if (p[j]! > 0) assignment[p[j]! - 1] = j - 1;
  return Object.freeze({ totalCost, assignment: Object.freeze(assignment) });
}

function findNextStep(region: IceRegion, cell: number, dists: Int32Array): number {
  const targetDist = dists[cell]! - 1;
  for (let d = 0; d < 3; d += 1) {
    const v = region.stepFrom(cell, DIRECTIONS[d]!);
    if (dists[v] === targetDist) return v;
  }
  return region.stepFrom(cell, DIRECTIONS[3]!);
}

function dirBetween(region: IceRegion, fromCell: number, toCell: number): Direction {
  const dr = region.rowOf(toCell) - region.rowOf(fromCell);
  const dc = region.colOf(toCell) - region.colOf(fromCell);
  return DELTA_KEY_TO_DIR[`${dr},${dc}`]!;
}

function advanceOneStep(
  region: IceRegion, pos: number[], goal: number[], occ: Int32Array,
  targetShelters: readonly number[], distFromTarget: readonly Int32Array[], frames: RobotFrame[],
): boolean {
  const r = pos.findIndex((p, idx) => p !== targetShelters[goal[idx]!]!);
  if (r < 0) return false;
  const target = targetShelters[goal[r]!]!;
  const blocker = occ[target]!;
  if (blocker >= 0) {
    const tmp = goal[r]!; goal[r] = goal[blocker]!; goal[blocker] = tmp;
    return true;
  }
  let cur = pos[r]!, moverCell = cur, nextEmptyCell = -1;
  const dists = distFromTarget[goal[r]!]!;
  while (cur !== target) {
    const nxt = findNextStep(region, cur, dists);
    if (occ[nxt]! >= 0) moverCell = nxt;
    else if (occ[cur]! >= 0) nextEmptyCell = nxt;
    cur = nxt;
  }
  const mover = occ[moverCell]!;
  const dir = dirBetween(region, moverCell, nextEmptyCell);
  occ[moverCell] = -1; occ[nextEmptyCell] = mover; pos[mover] = nextEmptyCell;
  if (mover !== r) { const tmp = goal[r]!; goal[r] = goal[mover]!; goal[mover] = tmp; }
  frames.push(Object.freeze({ positions: Object.freeze([...pos]), actionLabel: `R${mover + 1}: ${dir}` }));
  return true;
}

/** Synthesizes an exact-length collision-free sequential robot schedule via goal swaps. */
export function buildCollisionFreeFrames(
  region: IceRegion, targetShelters: readonly number[],
): readonly RobotFrame[] {
  const pos = [...region.robots];
  const goal = pos.map((_, i) => i);
  const occ = new Int32Array(region.cellCount).fill(-1);
  for (let i = 0; i < pos.length; i += 1) occ[pos[i]!] = i;
  const distFromTarget = targetShelters.map((s) => bfsDistancesFrom(region, s));
  const frames: RobotFrame[] = [Object.freeze({ positions: Object.freeze([...pos]), actionLabel: 'Start' })];
  while (advanceOneStep(region, pos, goal, occ, targetShelters, distFromTarget, frames)) { /* step */ }
  return Object.freeze(frames);
}

/** Solves minimum total single-robot instructions and builds frames for one region. */
export function solveIndividualRegion(region: IceRegion): RegionPlan {
  const costMatrix = region.robots.map((robotCell) => {
    const dists = bfsDistancesFrom(region, robotCell);
    return region.shelters.map((shelterCell) => {
      const d = dists[shelterCell]!;
      return d < 0 ? UNREACHABLE_COST : d;
    });
  });
  const { totalCost, assignment } = solveMinCostAssignment(costMatrix);
  const targetShelters = assignment.map((sIdx) => region.shelters[sIdx]!);
  const frames = buildCollisionFreeFrames(region, targetShelters);
  return Object.freeze({ regionIndex: region.index, minInstructions: BigInt(totalCost), frames });
}
