import { DIRS_4 } from '../../../shared/core/grid';
import { MinHeap } from '../../../shared/core/heap';
import { sampleTraceIndices } from '../../../shared/core/trace';
import type { ClusterMove, GoalTransferSolution, GridClusterFrame, StorageCluster } from './types';

interface ClusterAnalysis {
  readonly emptyStartIndex: number;
  readonly wallMask: Uint8Array;
  readonly wallIndices: readonly number[];
}

interface SearchNode {
  readonly state: number;
  readonly g: number;
  readonly f: number;
}

interface SearchContext {
  readonly width: number;
  readonly height: number;
  readonly v: number;
  readonly wallMask: Uint8Array;
  readonly gScore: Int32Array;
  readonly parent: Int32Array;
  readonly heap: MinHeap<SearchNode>;
}

function evaluateGoalMove(gP: number, gS: number, eP: number, eS: number): number {
  const approach = Math.abs(eP - (gP - 1)) + Math.abs(eS - gS) + (eS === gS && eP > gP ? 2 : 0);
  const remP = gP - 1;
  const tail = remP === 0 && gS === 0 ? 0 : remP >= gS ? 5 * remP + gS : 5 * gS + remP - 2;
  return approach + 1 + tail;
}

/** Exact obstacle-free 2D consistent heuristic for moving goal (gX, gY) to (0, 0) with empty at (eX, eY). */
export function slidingTileHeuristic(gX: number, gY: number, eX: number, eY: number): number {
  if (gX === 0 && gY === 0) return 0;
  let best = Number.POSITIVE_INFINITY;
  if (gX > 0) best = Math.min(best, evaluateGoalMove(gX, gY, eX, eY));
  if (gY > 0) best = Math.min(best, evaluateGoalMove(gY, gX, eY, eX));
  return best;
}

function heuristicAt(gIdx: number, eIdx: number, width: number): number {
  const gX = gIdx % width;
  const eX = eIdx % width;
  return slidingTileHeuristic(gX, (gIdx - gX) / width, eX, (eIdx - eX) / width);
}

function analyzeCluster(cluster: StorageCluster): ClusterAnalysis {
  const nodes = cluster.nodes;
  const emptyIndices = nodes.reduce<number[]>((acc, n, i) => (n.used === 0 ? (acc.push(i), acc) : acc), []);
  if (emptyIndices.length !== 1) throw new Error(`Expected exactly 1 empty node, found ${emptyIndices.length}`);
  const emptyStartIndex = emptyIndices[0]!;
  const emptySize = nodes[emptyStartIndex]!.size;
  const wallMask = new Uint8Array(nodes.length);
  const wallIndices: number[] = [];
  let maxUsed = 0;
  let minSize = Number.POSITIVE_INFINITY;
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i]!;
    if (node.used > emptySize) { wallMask[i] = 1; wallIndices.push(i); }
    else { if (node.used > maxUsed) maxUsed = node.used; if (node.size < minSize) minSize = node.size; }
  }
  if (maxUsed > minSize) throw new Error(`Movable node used (${maxUsed}T) exceeds minimum movable size (${minSize}T)`);
  if (wallMask[cluster.goalStartIndex] === 1 || wallMask[cluster.targetIndex] === 1) {
    throw new Error('Goal start node or target (0, 0) node cannot be a wall');
  }
  return { emptyStartIndex, wallMask, wallIndices: Object.freeze(wallIndices) };
}

function createSearchContext(cluster: StorageCluster, wallMask: Uint8Array, emptyStartIndex: number): SearchContext {
  const v = cluster.nodeCount;
  const ctx: SearchContext = {
    width: cluster.width,
    height: cluster.height,
    v,
    wallMask,
    gScore: new Int32Array(v * v).fill(-1),
    parent: new Int32Array(v * v).fill(-1),
    heap: new MinHeap<SearchNode>((a, b) => a.f - b.f || a.g - b.g),
  };
  const startState = cluster.goalStartIndex * v + emptyStartIndex;
  ctx.gScore[startState] = 0;
  ctx.heap.push({ state: startState, g: 0, f: heuristicAt(cluster.goalStartIndex, emptyStartIndex, cluster.width) });
  return ctx;
}

function expandState(ctx: SearchContext, state: number, g: number, gIdx: number, eIdx: number): void {
  const eX = eIdx % ctx.width;
  const eY = (eIdx - eX) / ctx.width;
  for (const [dy, dx] of DIRS_4) {
    const nx = eX + dx;
    const ny = eY + dy;
    if (nx < 0 || nx >= ctx.width || ny < 0 || ny >= ctx.height) continue;
    const nIdx = ny * ctx.width + nx;
    if (ctx.wallMask[nIdx] === 1) continue;
    const nextGoal = nIdx === gIdx ? eIdx : gIdx;
    const nextState = nextGoal * ctx.v + nIdx;
    if (ctx.gScore[nextState] !== -1) continue;
    const nextG = g + 1;
    ctx.gScore[nextState] = nextG;
    ctx.parent[nextState] = state;
    ctx.heap.push({ state: nextState, g: nextG, f: nextG + heuristicAt(nextGoal, nIdx, ctx.width) });
  }
}

function reconstructMoves(parent: Int32Array, endState: number, startState: number, v: number): readonly ClusterMove[] {
  const moves: ClusterMove[] = [];
  for (let cur = endState; cur !== startState; cur = parent[cur]!) {
    moves.push(Object.freeze({ fromIndex: cur % v, toIndex: parent[cur]! % v }));
  }
  moves.reverse();
  return Object.freeze(moves);
}

/** Finds minimum moves to transfer goal data from (width - 1, 0) to (0, 0) using bipartite Joint A*. */
export function solveGoalTransfer(cluster: StorageCluster): GoalTransferSolution {
  if (cluster.width === 1) {
    const emptyStartIndex = cluster.nodes.findIndex((n) => n.used === 0);
    return Object.freeze({ steps: 0, moves: Object.freeze([]), emptyStartIndex, wallIndices: Object.freeze([]) });
  }
  const { emptyStartIndex, wallMask, wallIndices } = analyzeCluster(cluster);
  const ctx = createSearchContext(cluster, wallMask, emptyStartIndex);
  const startState = cluster.goalStartIndex * ctx.v + emptyStartIndex;
  while (!ctx.heap.isEmpty) {
    const node = ctx.heap.pop()!;
    const eIdx = node.state % ctx.v;
    const gIdx = (node.state - eIdx) / ctx.v;
    if (gIdx === 0) {
      const moves = reconstructMoves(ctx.parent, node.state, startState, ctx.v);
      return Object.freeze({ steps: node.g, moves, emptyStartIndex, wallIndices });
    }
    expandState(ctx, node.state, node.g, gIdx, eIdx);
  }
  throw new Error('Goal node cannot reach (0, 0)');
}

function buildGoalFrame(
  cluster: StorageCluster, sol: GoalTransferSolution, emptyIndex: number | null, goalIndex: number,
  emptyTrail: readonly number[], goalTrail: readonly number[], movesExecuted: number,
  stepIndex: number, totalSteps: number,
): GridClusterFrame {
  return Object.freeze({
    mode: 'goal-transfer', cluster, wallIndices: sol.wallIndices, emptyIndex, goalIndex,
    targetIndex: cluster.targetIndex, activeSourceIndex: null, viableTargetsForSource: Object.freeze([]),
    cumulativeViablePairs: 0, emptyTrail: Object.freeze(emptyTrail.slice()), goalTrail: Object.freeze(goalTrail.slice()),
    movesExecuted, totalMoves: sol.moves.length, stepIndex, totalSteps,
  });
}

/** Generates sampled Part 2 move frames with cumulative empty and goal trails. */
export function traceGoalTransfer(cluster: StorageCluster, maxSteps: number): readonly GridClusterFrame[] {
  const sol = solveGoalTransfer(cluster);
  const sampled = sampleTraceIndices(sol.moves.length + 1, maxSteps);
  let emptyIndex = sol.emptyStartIndex >= 0 ? sol.emptyStartIndex : null;
  let goalIndex = cluster.goalStartIndex;
  const emptyTrail: number[] = emptyIndex === null ? [] : [emptyIndex];
  const goalTrail: number[] = [goalIndex];
  const frames: GridClusterFrame[] = [];
  let cursor = 0;
  for (let m = 0; m <= sol.moves.length; m += 1) {
    if (m === sampled[cursor]) {
      frames.push(buildGoalFrame(cluster, sol, emptyIndex, goalIndex, emptyTrail, goalTrail, m, cursor, sampled.length));
      cursor += 1;
    }
    if (m < sol.moves.length) {
      const move = sol.moves[m]!;
      if (goalIndex === move.fromIndex) { goalIndex = move.toIndex; goalTrail.push(goalIndex); }
      emptyIndex = move.fromIndex;
      emptyTrail.push(emptyIndex);
    }
  }
  return Object.freeze(frames);
}
