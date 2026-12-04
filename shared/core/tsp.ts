export const MAX_HELD_KARP_NODES = 20;

export type HeldKarpGoal = 'min' | 'max';

export interface HeldKarpOptions {
  readonly nodeCount: number;
  readonly weight: (from: number, to: number) => number;
  readonly goal: HeldKarpGoal;
  readonly closedCycle: boolean;
  readonly fixedStart?: number;
}

export interface HeldKarpResult {
  readonly totalWeight: number;
  readonly order: readonly number[];
  readonly statesEvaluated: number;
}

function isBetterWeight(candidate: number, current: number, goal: HeldKarpGoal): boolean {
  return goal === 'min' ? candidate < current : candidate > current;
}

function validateHeldKarpOptions(options: HeldKarpOptions): number | null {
  const { nodeCount, closedCycle, fixedStart } = options;
  if (!Number.isInteger(nodeCount) || nodeCount < 1 || nodeCount > MAX_HELD_KARP_NODES) {
    throw new RangeError(`Held-Karp nodeCount must be an integer in 1..${MAX_HELD_KARP_NODES}, got ${nodeCount}`);
  }
  const start = fixedStart ?? (closedCycle ? 0 : null);
  if (start !== null && (!Number.isInteger(start) || start < 0 || start >= nodeCount)) {
    throw new RangeError(`Held-Karp fixedStart must be an integer in 0..${nodeCount - 1}, got ${start}`);
  }
  return start;
}

function relaxTransition(
  mask: number,
  last: number,
  options: HeldKarpOptions,
  dp: Float64Array,
  parent: Int8Array,
): void {
  const n = options.nodeCount;
  const curWeight = dp[mask * n + last]!;
  for (let next = 0; next < n; next += 1) {
    if ((mask & (1 << next)) !== 0) continue;
    const nextIdx = (mask | (1 << next)) * n + next;
    const candidate = curWeight + options.weight(last, next);
    if (isBetterWeight(candidate, dp[nextIdx]!, options.goal)) {
      dp[nextIdx] = candidate;
      parent[nextIdx] = last;
    }
  }
}

function fillHeldKarpTable(
  options: HeldKarpOptions,
  startNode: number | null,
  dp: Float64Array,
  parent: Int8Array,
): number {
  const n = options.nodeCount;
  const identity = options.goal === 'min' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  const totalMasks = 1 << n;
  const requiredBit = startNode === null ? 0 : 1 << startNode;
  let statesEvaluated = 0;

  for (let mask = 1; mask < totalMasks; mask += 1) {
    if ((mask & requiredBit) !== requiredBit) continue;
    for (let last = 0; last < n; last += 1) {
      if ((mask & (1 << last)) === 0 || dp[mask * n + last] === identity) continue;
      statesEvaluated += 1;
      relaxTransition(mask, last, options, dp, parent);
    }
  }
  return statesEvaluated;
}

function pickBestEnd(
  options: HeldKarpOptions,
  startNode: number | null,
  fullMask: number,
  dp: Float64Array,
): { readonly bestLast: number; readonly totalWeight: number } {
  const n = options.nodeCount;
  let bestLast = -1;
  let totalWeight = options.goal === 'min' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;

  for (let last = 0; last < n; last += 1) {
    if (startNode !== null && last === startNode) continue;
    const closeCost = options.closedCycle ? options.weight(last, startNode!) : 0;
    const candidate = dp[fullMask * n + last]! + closeCost;
    if (bestLast === -1 || isBetterWeight(candidate, totalWeight, options.goal)) {
      bestLast = last;
      totalWeight = candidate;
    }
  }
  return { bestLast, totalWeight };
}

function reconstructPath(parent: Int8Array, n: number, fullMask: number, bestLast: number): readonly number[] {
  const order = new Array<number>(n);
  let mask = fullMask;
  let cursor = bestLast;
  for (let pos = n - 1; pos >= 0; pos -= 1) {
    order[pos] = cursor;
    const prev = parent[mask * n + cursor]!;
    mask ^= 1 << cursor;
    cursor = prev;
  }
  return Object.freeze(order);
}

/**
 * Exact O(N^2 * 2^N) bitmask Held-Karp DP solver for minimum/maximum Hamiltonian paths and cycles.
 * Returns `order` listing the N distinct visited node indices in traversal order.
 */
export function solveHeldKarp(options: HeldKarpOptions): HeldKarpResult {
  const startNode = validateHeldKarpOptions(options);
  const n = options.nodeCount;
  if (n === 1) {
    return Object.freeze({ totalWeight: 0, order: Object.freeze([0]), statesEvaluated: 1 });
  }

  const totalMasks = 1 << n;
  const identity = options.goal === 'min' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  const dp = new Float64Array(totalMasks * n).fill(identity);
  const parent = new Int8Array(totalMasks * n).fill(-1);

  if (startNode !== null) {
    dp[(1 << startNode) * n + startNode] = 0;
  } else {
    for (let i = 0; i < n; i += 1) dp[(1 << i) * n + i] = 0;
  }

  const statesEvaluated = fillHeldKarpTable(options, startNode, dp, parent);
  const fullMask = totalMasks - 1;
  const { bestLast, totalWeight } = pickBestEnd(options, startNode, fullMask, dp);
  const order = reconstructPath(parent, n, fullMask, bestLast);
  return Object.freeze({ totalWeight, order, statesEvaluated });
}
