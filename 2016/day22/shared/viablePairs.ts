import { sampleTraceIndices } from '../../../shared/core/trace';
import type { GridClusterFrame, StorageCluster, StorageNode } from './types';

function lowerBound(sorted: Int32Array, target: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid]! < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function buildSortedAvail(nodes: readonly StorageNode[]): Int32Array {
  const sorted = new Int32Array(nodes.length);
  for (let i = 0; i < nodes.length; i += 1) {
    sorted[i] = nodes[i]!.avail;
  }
  sorted.sort();
  return sorted;
}

function countTargetsForNode(node: StorageNode, sortedAvail: Int32Array): number {
  if (node.used === 0) return 0;
  const fitCount = sortedAvail.length - lowerBound(sortedAvail, node.used);
  return node.avail >= node.used ? fitCount - 1 : fitCount;
}

function collectTargetIndices(nodes: readonly StorageNode[], sourceIndex: number): readonly number[] {
  const source = nodes[sourceIndex]!;
  if (source.used === 0) return Object.freeze([]);
  const targets: number[] = [];
  for (let j = 0; j < nodes.length; j += 1) {
    if (j !== sourceIndex && source.used <= nodes[j]!.avail) {
      targets.push(j);
    }
  }
  return Object.freeze(targets);
}

function summarizeClusterNodes(nodes: readonly StorageNode[]): {
  readonly emptyIndex: number | null;
  readonly wallIndices: readonly number[];
} {
  let emptyIndex: number | null = null;
  let maxAvail = 0;
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i]!;
    if (emptyIndex === null && node.used === 0) emptyIndex = i;
    if (node.avail > maxAvail) maxAvail = node.avail;
  }
  const walls: number[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    if (nodes[i]!.used > maxAvail) walls.push(i);
  }
  return { emptyIndex, wallIndices: Object.freeze(walls) };
}

/** Counts ordered viable pairs (A, B) with A !== B, A.used > 0, and A.used <= B.avail in O(N log N). */
export function countViablePairs(cluster: StorageCluster): number {
  const sortedAvail = buildSortedAvail(cluster.nodes);
  let total = 0;
  for (const node of cluster.nodes) {
    total += countTargetsForNode(node, sortedAvail);
  }
  return total;
}

/** Generates sampled Part 1 scan frames across source nodes while tracking cumulative viable pairs. */
export function traceViablePairs(cluster: StorageCluster, maxSteps: number): readonly GridClusterFrame[] {
  const nodes = cluster.nodes;
  const sortedAvail = buildSortedAvail(nodes);
  const sampled = sampleTraceIndices(nodes.length, maxSteps);
  const { emptyIndex, wallIndices } = summarizeClusterNodes(nodes);
  const emptyTrail = emptyIndex === null ? Object.freeze([]) : Object.freeze([emptyIndex]);
  const goalTrail = Object.freeze([cluster.goalStartIndex]);

  const frames: GridClusterFrame[] = [];
  let cumulative = 0;
  let cursor = 0;
  for (let i = 0; i < nodes.length; i += 1) {
    cumulative += countTargetsForNode(nodes[i]!, sortedAvail);
    if (i !== sampled[cursor]) continue;
    frames.push(Object.freeze({
      mode: 'viable-pairs',
      cluster,
      wallIndices,
      emptyIndex,
      goalIndex: cluster.goalStartIndex,
      targetIndex: cluster.targetIndex,
      activeSourceIndex: i,
      viableTargetsForSource: collectTargetIndices(nodes, i),
      cumulativeViablePairs: cumulative,
      emptyTrail,
      goalTrail,
      movesExecuted: 0,
      totalMoves: 0,
      stepIndex: cursor,
      totalSteps: sampled.length,
    }));
    cursor += 1;
  }
  return Object.freeze(frames);
}
