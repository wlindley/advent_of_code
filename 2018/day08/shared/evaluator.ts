import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import type { LicenseMode, LicenseNode, LicenseTraceFrame, LicenseTree } from './types';

export interface MetadataSumResult {
  readonly total: number;
  readonly order: readonly LicenseNode[];
  readonly valueById: ReadonlyMap<number, number>;
}

export interface NodeValueResult {
  readonly rootValue: number;
  readonly order: readonly LicenseNode[];
  readonly valueById: ReadonlyMap<number, number>;
}

/** Iteratively collects license tree nodes in left-to-right post-order. */
export function collectPostOrderNodes(root: LicenseNode): readonly LicenseNode[] {
  const stack: LicenseNode[] = [root];
  const reversed: LicenseNode[] = [];
  while (stack.length > 0) {
    const node = stack.pop()!;
    reversed.push(node);
    for (const child of node.children) {
      stack.push(child);
    }
  }
  reversed.reverse();
  return Object.freeze(reversed);
}

/** Sums own metadata across all nodes in post-order (Part 1). */
export function computeMetadataSum(tree: LicenseTree): MetadataSumResult {
  const order = collectPostOrderNodes(tree.root);
  const valueById = new Map<number, number>();
  let total = 0;
  for (const node of order) {
    const own = node.ownMetadataSum;
    valueById.set(node.id, own);
    total += own;
  }
  return { total, order, valueById };
}

function evaluateSingleNodeValue(
  node: LicenseNode,
  valueById: ReadonlyMap<number, number>,
): number {
  if (node.children.length === 0) {
    return node.ownMetadataSum;
  }
  let sum = 0;
  for (const index of node.metadata) {
    if (index >= 1 && index <= node.children.length) {
      const child = node.children[index - 1]!;
      sum += valueById.get(child.id)!;
    }
  }
  return sum;
}

/** Evaluates indexed child-reference node values in a single O(N) iterative post-order pass (Part 2). */
export function computeNodeValues(tree: LicenseTree): NodeValueResult {
  const order = collectPostOrderNodes(tree.root);
  const valueById = new Map<number, number>();
  for (const node of order) {
    valueById.set(node.id, evaluateSingleNodeValue(node, valueById));
  }
  return {
    rootValue: valueById.get(tree.root.id)!,
    order,
    valueById,
  };
}

function buildRunningTotals(
  order: readonly LicenseNode[],
  valueById: ReadonlyMap<number, number>,
  mode: LicenseMode,
): readonly number[] {
  const totals: number[] = [];
  let cumulative = 0;
  for (const node of order) {
    const nodeValue = valueById.get(node.id)!;
    if (mode === 'metadata-sum') {
      cumulative += nodeValue;
      totals.push(cumulative);
    } else {
      totals.push(nodeValue);
    }
  }
  return totals;
}

function createTraceFrame(
  stepIndex: number,
  mode: LicenseMode,
  orderIndex: number,
  totalNodes: number,
  node: LicenseNode,
  activeNodeValue: number,
  runningTotal: number,
): LicenseTraceFrame {
  return Object.freeze({
    stepIndex,
    mode,
    visitedNodes: orderIndex + 1,
    totalNodes,
    activeNodeId: node.id,
    activeDepth: node.depth,
    activeMetadata: node.metadata,
    activeNodeValue,
    runningTotal,
    activeSpan: Object.freeze([node.startToken, node.endToken] as const),
  });
}

/** Samples bounded post-order evaluation frames for visualization. */
export function traceLicenseEvaluation(
  tree: LicenseTree,
  mode: LicenseMode,
  maxSteps: number,
): readonly LicenseTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const evaluation = mode === 'metadata-sum' ? computeMetadataSum(tree) : computeNodeValues(tree);
  const runningTotals = buildRunningTotals(evaluation.order, evaluation.valueById, mode);
  const sampled = sampleTraceIndices(evaluation.order.length, limit);
  const frames: LicenseTraceFrame[] = [];

  for (let i = 0; i < sampled.length; i += 1) {
    const idx = sampled[i]!;
    const node = evaluation.order[idx]!;
    frames.push(
      createTraceFrame(
        i,
        mode,
        idx,
        evaluation.order.length,
        node,
        evaluation.valueById.get(node.id)!,
        runningTotals[idx]!,
      ),
    );
  }
  return Object.freeze(frames);
}
