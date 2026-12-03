import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import {
  multiplyIds,
  selectTopK,
  type FrequencyComparator,
  type IdFrequency,
} from './frequency';
import { ContainerInventory, parseContainerInventory } from './inventory';

export const TOP_COMMON_COUNT = 3;
export const LEADERBOARD_LIMIT = 10;
export const DEFAULT_MAX_TRACE_STEPS = 120;

/** Snapshot of container tally state during a single-pass inventory scan. */
export interface InventoryScanFrame {
  readonly step: number;
  readonly totalCrates: number;
  readonly currentId: bigint | null;
  readonly currentIdCount: number;
  readonly distinctCount: number;
  readonly leaderboard: readonly IdFrequency[];
  readonly topProduct: bigint | null;
}

function buildInitialFrame(totalCrates: number): InventoryScanFrame {
  return Object.freeze({
    step: 0,
    totalCrates,
    currentId: null,
    currentIdCount: 0,
    distinctCount: 0,
    leaderboard: Object.freeze([]),
    topProduct: null,
  });
}

function buildStepFrame(
  step: number,
  totalCrates: number,
  currentId: bigint,
  currentIdCount: number,
  counts: ReadonlyMap<bigint, number>,
  comparator: FrequencyComparator,
): InventoryScanFrame {
  const entries: IdFrequency[] = [];
  for (const [id, count] of counts) {
    entries.push(Object.freeze({ id, count }));
  }
  const leaderboard = selectTopK(entries, LEADERBOARD_LIMIT, comparator);
  const topProduct =
    leaderboard.length >= TOP_COMMON_COUNT
      ? multiplyIds(leaderboard.slice(0, TOP_COMMON_COUNT))
      : null;

  return Object.freeze({
    step,
    totalCrates,
    currentId,
    currentIdCount,
    distinctCount: counts.size,
    leaderboard,
    topProduct,
  });
}

function traceInventoryScan(
  inventory: ContainerInventory,
  comparator: FrequencyComparator,
  options: TraceOptions | undefined,
): readonly InventoryScanFrame[] {
  const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const sampleSteps = sampleTraceIndices(inventory.count + 1, maxSteps);
  const counts = new Map<bigint, number>();
  const frames: InventoryScanFrame[] = [];
  let sampleCursor = 0;

  if (sampleSteps[0] === 0) {
    frames.push(buildInitialFrame(inventory.count));
    sampleCursor = 1;
  }

  for (let step = 1; step <= inventory.count; step += 1) {
    const id = inventory.ids[step - 1]!;
    const prev = counts.get(id);
    const nextCount = prev === undefined ? 1 : prev + 1;
    counts.set(id, nextCount);
    if (sampleSteps[sampleCursor] === step) {
      frames.push(buildStepFrame(step, inventory.count, id, nextCount, counts, comparator));
      sampleCursor += 1;
    }
  }
  return Object.freeze(frames);
}

/** Creates a Dusty Shed frequency-product solver parameterized by ranking comparator. */
export function createFrequencyProductSolver(
  comparator: FrequencyComparator,
): PuzzleSolver<ContainerInventory, bigint, InventoryScanFrame> {
  return Object.freeze({
    parse: parseContainerInventory,
    solve(inventory: ContainerInventory): bigint {
      const top = inventory.selectTopFrequencies(TOP_COMMON_COUNT, comparator);
      if (top.length < TOP_COMMON_COUNT) {
        throw new RangeError(
          `Expected at least ${TOP_COMMON_COUNT} distinct container IDs, got ${top.length}`,
        );
      }
      return multiplyIds(top);
    },
    trace(inventory: ContainerInventory, options?: TraceOptions): readonly InventoryScanFrame[] {
      return traceInventoryScan(inventory, comparator, options);
    },
  });
}
