import { solveHeldKarp } from '../../../shared/core';

/**
 * Solves the exact Traveling Salesperson tour starting at POI 0 via shared bitmask Held-Karp DP.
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
  const result = solveHeldKarp({
    nodeCount: k,
    weight: (from, to) => distances[from]![to]!,
    goal: 'min',
    closedCycle: returnToOrigin,
    fixedStart: 0,
  });
  const order = returnToOrigin && k > 1 ? Object.freeze([...result.order, 0]) : result.order;
  return Object.freeze({ totalSteps: result.totalWeight, order });
}
