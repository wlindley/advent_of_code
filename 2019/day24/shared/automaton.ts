import {
  FLAT_NEIGHBOR_MASKS,
  REC_INNER_MASKS,
  REC_OUTER_MASKS,
  REC_SAME_MASKS,
} from './neighbors';
import {
  CELL_COUNT,
  CENTER_CELL,
  CENTER_MASK,
  popcount25,
  type ErisLevelSlice,
} from './types';

export {
  FLAT_NEIGHBOR_MASKS,
  REC_INNER_MASKS,
  REC_OUTER_MASKS,
  REC_SAME_MASKS,
  popcount25,
};

/** Advances a flat 5x5 Eris bug mask by one minute. */
export function stepFlatMask(mask: number): number {
  let next = 0;
  for (let i = 0; i < CELL_COUNT; i += 1) {
    const bit = 1 << i;
    const adj = popcount25(mask & FLAT_NEIGHBOR_MASKS[i]!);
    const alive = (mask & bit) !== 0;
    if (adj === 1 || (!alive && adj === 2)) {
      next |= bit;
    }
  }
  return next;
}

/** Advances one recursive Eris depth given same, outer (d-1), and inner (d+1) masks. */
export function stepRecursiveLevel(same: number, outer: number, inner: number): number {
  let next = 0;
  for (let i = 0; i < CELL_COUNT; i += 1) {
    if (i === CENTER_CELL) continue;
    const adj =
      popcount25(same & REC_SAME_MASKS[i]!) +
      popcount25(outer & REC_OUTER_MASKS[i]!) +
      popcount25(inner & REC_INNER_MASKS[i]!);
    const bit = 1 << i;
    if (adj === 1 || ((same & bit) === 0 && adj === 2)) {
      next |= bit;
    }
  }
  return next;
}

/** Steps flat Eris layouts until the first repeated mask (whose value equals biodiversity). */
export function findFirstRepeatedMask(initialMask: number): {
  readonly biodiversity: number;
  readonly history: readonly number[];
} {
  const seen = new Set<number>([initialMask]);
  const history = [initialMask];
  let cur = initialMask;
  while (true) {
    cur = stepFlatMask(cur);
    history.push(cur);
    if (seen.has(cur)) {
      return Object.freeze({ biodiversity: cur, history: Object.freeze(history) });
    }
    seen.add(cur);
  }
}

function buildLevelSnapshot(
  buf: Int32Array,
  lo: number,
  hi: number,
  offset: number,
): readonly ErisLevelSlice[] {
  const levels: ErisLevelSlice[] = [];
  for (let d = lo; d <= hi; d += 1) {
    levels.push(Object.freeze({ depth: d, mask: buf[d + offset]! }));
  }
  return Object.freeze(levels);
}

function countBugsInRange(buf: Int32Array, lo: number, hi: number, offset: number): number {
  let total = 0;
  for (let d = lo; d <= hi; d += 1) {
    total += popcount25(buf[d + offset]!);
  }
  return total;
}

export interface RecursiveSimulationSnapshot {
  readonly minute: number;
  readonly totalBugs: number;
  readonly levels: readonly ErisLevelSlice[];
}

export interface RecursiveSimulationResult {
  readonly totalBugs: number;
  readonly snapshots: readonly RecursiveSimulationSnapshot[];
}

function maybeRecordSnapshot(
  snapshots: RecursiveSimulationSnapshot[],
  sampledMinutes: ReadonlySet<number> | null,
  minute: number,
  buf: Int32Array,
  lo: number,
  hi: number,
  offset: number,
): void {
  if (sampledMinutes !== null && sampledMinutes.has(minute)) {
    snapshots.push(
      Object.freeze({
        minute,
        totalBugs: countBugsInRange(buf, lo, hi, offset),
        levels: buildLevelSnapshot(buf, lo, hi, offset),
      }),
    );
  }
}

/** Simulates recursive Eris levels for `minutes`, optionally capturing sampled snapshots. */
export function runRecursiveSimulation(
  initialMask: number,
  minutes: number,
  sampledMinutes: ReadonlySet<number> | null,
): RecursiveSimulationResult {
  if (!Number.isInteger(minutes) || minutes < 0) {
    throw new RangeError(`minutes must be a non-negative integer, got ${minutes}`);
  }
  const offset = minutes + 2;
  let cur = new Int32Array(2 * minutes + 5);
  let next = new Int32Array(2 * minutes + 5);
  cur[offset] = initialMask & ~CENTER_MASK;
  let lo = 0;
  let hi = 0;
  const snapshots: RecursiveSimulationSnapshot[] = [];
  maybeRecordSnapshot(snapshots, sampledMinutes, 0, cur, lo, hi, offset);

  for (let m = 1; m <= minutes; m += 1) {
    for (let d = lo - 1; d <= hi + 1; d += 1) {
      const idx = d + offset;
      next[idx] = stepRecursiveLevel(cur[idx]!, cur[idx - 1]!, cur[idx + 1]!);
    }
    if (next[lo - 1 + offset] !== 0) lo -= 1;
    if (next[hi + 1 + offset] !== 0) hi += 1;
    const swap = cur;
    cur = next;
    next = swap;
    maybeRecordSnapshot(snapshots, sampledMinutes, m, cur, lo, hi, offset);
  }
  return Object.freeze({
    totalBugs: countBugsInRange(cur, lo, hi, offset),
    snapshots: Object.freeze(snapshots),
  });
}
