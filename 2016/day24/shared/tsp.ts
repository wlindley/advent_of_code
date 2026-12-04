const INF = 0x3fffffff;

function fillHeldKarpTable(
  distances: readonly (readonly number[])[],
  k: number,
  dp: Int32Array,
  prev: Int32Array,
): void {
  const numMasks = 1 << k;
  dp[k] = 0;
  for (let mask = 1; mask < numMasks; mask += 1) {
    if ((mask & 1) === 0) continue;
    for (let last = 0; last < k; last += 1) {
      const curCost = dp[mask * k + last]!;
      if (curCost >= INF) continue;
      for (let next = 1; next < k; next += 1) {
        if ((mask & (1 << next)) !== 0) continue;
        const nextMask = mask | (1 << next);
        const cand = curCost + distances[last]![next]!;
        const idx = nextMask * k + next;
        if (cand < dp[idx]!) {
          dp[idx] = cand;
          prev[idx] = last;
        }
      }
    }
  }
}

function pickBestEndpoint(
  distances: readonly (readonly number[])[],
  k: number,
  fullMask: number,
  dp: Int32Array,
  returnToOrigin: boolean,
): { readonly bestLast: number; readonly bestCost: number } {
  let bestLast = 1;
  let bestCost = dp[fullMask * k + 1]! + (returnToOrigin ? distances[1]![0]! : 0);
  for (let last = 2; last < k; last += 1) {
    const cost = dp[fullMask * k + last]! + (returnToOrigin ? distances[last]![0]! : 0);
    if (cost < bestCost) {
      bestCost = cost;
      bestLast = last;
    }
  }
  return { bestLast, bestCost };
}

function reconstructOrder(
  k: number,
  fullMask: number,
  bestLast: number,
  prev: Int32Array,
  returnToOrigin: boolean,
): readonly number[] {
  const reversed: number[] = [];
  let mask = fullMask;
  let cursor = bestLast;
  while (cursor !== 0) {
    reversed.push(cursor);
    const parent = prev[mask * k + cursor]!;
    mask ^= 1 << cursor;
    cursor = parent;
  }
  reversed.push(0);
  reversed.reverse();
  if (returnToOrigin) reversed.push(0);
  return Object.freeze(reversed);
}

/**
 * Solves the exact Traveling Salesperson tour starting at POI 0 via bitmask Held-Karp DP.
 * Supports both open tours (`returnToOrigin = false`) and closed cycles (`returnToOrigin = true`).
 */
export function solveHeldKarpTour(
  distances: readonly (readonly number[])[],
  returnToOrigin: boolean,
): { readonly totalSteps: number; readonly order: readonly number[] } {
  const k = distances.length;
  if (k === 0) {
    throw new Error('Distance matrix cannot be empty');
  }
  if (k === 1) {
    return Object.freeze({ totalSteps: 0, order: Object.freeze([0]) });
  }
  const numMasks = 1 << k;
  const dp = new Int32Array(numMasks * k).fill(INF);
  const prev = new Int32Array(numMasks * k).fill(-1);
  fillHeldKarpTable(distances, k, dp, prev);
  const fullMask = numMasks - 1;
  const { bestLast, bestCost } = pickBestEndpoint(distances, k, fullMask, dp, returnToOrigin);
  const order = reconstructOrder(k, fullMask, bestLast, prev, returnToOrigin);
  return Object.freeze({ totalSteps: bestCost, order });
}
