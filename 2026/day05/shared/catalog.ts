import type { MicrowaveButton, PathStep, ReachableEntry } from './types';

/** Immutable BFS catalog of all display values reachable within a press budget. */
export class ReachableCatalog {
  private readonly entryMap: ReadonlyMap<bigint, ReachableEntry>;
  private readonly orderedValues: readonly bigint[];
  private readonly countsByLevel: readonly number[];

  constructor(
    entryMap: ReadonlyMap<bigint, ReachableEntry>,
    orderedValues: readonly bigint[],
    countsByLevel: readonly number[],
  ) {
    this.entryMap = entryMap;
    this.orderedValues = Object.freeze([...orderedValues]);
    this.countsByLevel = Object.freeze([...countsByLevel]);
    Object.freeze(this);
  }

  get size(): number {
    return this.orderedValues.length;
  }

  get maxDepth(): number {
    return this.countsByLevel.length - 1;
  }

  get levelCounts(): readonly number[] {
    return this.countsByLevel;
  }

  get values(): readonly bigint[] {
    return this.orderedValues;
  }

  get entries(): ReadonlyMap<bigint, ReachableEntry> {
    return this.entryMap;
  }

  get sum(): bigint {
    let total = 0n;
    for (const value of this.orderedValues) {
      total += value;
    }
    return total;
  }

  has(value: bigint): boolean {
    return this.entryMap.has(value);
  }

  entryOf(value: bigint): ReachableEntry | undefined {
    return this.entryMap.get(value);
  }

  /** Reconstructs a shortest sequence of button presses leading to `value`. */
  reconstructPath(value: bigint): readonly PathStep[] {
    let entry = this.entryMap.get(value);
    if (entry === undefined) {
      throw new Error(`Value ${value} is not reachable in this catalog`);
    }
    const steps: PathStep[] = [];
    while (entry.parent !== null) {
      steps.push(
        Object.freeze({
          buttonLabel: entry.buttonLabel!,
          before: entry.parent,
          after: entry.value,
        }),
      );
      entry = this.entryMap.get(entry.parent)!;
    }
    steps.reverse();
    return Object.freeze(steps);
  }
}

function expandFrontier(
  frontier: readonly bigint[],
  buttons: readonly MicrowaveButton[],
  depth: number,
  entryMap: Map<bigint, ReachableEntry>,
  orderedValues: bigint[],
): bigint[] {
  const nextFrontier: bigint[] = [];
  for (const current of frontier) {
    for (const button of buttons) {
      const nextVal = button.apply(current);
      if (!entryMap.has(nextVal)) {
        entryMap.set(
          nextVal,
          Object.freeze({ value: nextVal, depth, parent: current, buttonLabel: button.label }),
        );
        orderedValues.push(nextVal);
        nextFrontier.push(nextVal);
      }
    }
  }
  return nextFrontier;
}

/** Runs level-by-level BFS from `initialValue` for up to `maxPresses` button presses. */
export function exploreReachable(
  buttons: readonly MicrowaveButton[],
  maxPresses: number,
  initialValue: bigint,
): ReachableCatalog {
  if (!Number.isInteger(maxPresses) || maxPresses < 0) {
    throw new Error(`maxPresses must be a non-negative integer, got ${maxPresses}`);
  }
  if (initialValue < 0n) {
    throw new Error(`initialValue must be non-negative, got ${initialValue}`);
  }

  const root = Object.freeze<ReachableEntry>({
    value: initialValue,
    depth: 0,
    parent: null,
    buttonLabel: null,
  });
  const entryMap = new Map<bigint, ReachableEntry>([[initialValue, root]]);
  const orderedValues: bigint[] = [initialValue];
  const countsByLevel: number[] = [1];
  let frontier: bigint[] = [initialValue];

  for (let depth = 1; depth <= maxPresses; depth += 1) {
    frontier = expandFrontier(frontier, buttons, depth, entryMap, orderedValues);
    countsByLevel.push(frontier.length);
  }

  return new ReachableCatalog(entryMap, orderedValues, countsByLevel);
}
