import type { PuzzleSolver, TraceOptions } from '../../../shared/core';
import { parseMicrowaveButtons } from './buttons';
import { ReachableCatalog } from './catalog';
import { sampleCatalogTrace } from './solver';
import type { MicrowaveButton, MicrowaveTraceStep, ReachableEntry } from './types';

function expandBoundedFrontier(
  frontier: readonly bigint[],
  buttons: readonly MicrowaveButton[],
  depth: number,
  maxDisplayValue: bigint,
  entryMap: Map<bigint, ReachableEntry>,
  orderedValues: bigint[],
): bigint[] {
  const nextFrontier: bigint[] = [];
  for (const current of frontier) {
    for (const button of buttons) {
      const nextVal = button.apply(current);
      if (nextVal <= maxDisplayValue && !entryMap.has(nextVal)) {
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

/** Explores every display value reachable in any number of presses without exceeding `maxDisplayValue`. */
export function exploreBoundedReachable(
  buttons: readonly MicrowaveButton[],
  maxDisplayValue: bigint,
  initialValue: bigint,
): ReachableCatalog {
  if (maxDisplayValue < 0n) {
    throw new Error(`maxDisplayValue must be non-negative, got ${maxDisplayValue}`);
  }
  if (initialValue < 0n || initialValue > maxDisplayValue) {
    throw new Error(`initialValue must be between 0 and ${maxDisplayValue}, got ${initialValue}`);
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
  let depth = 0;

  while (frontier.length > 0) {
    depth += 1;
    frontier = expandBoundedFrontier(
      frontier, buttons, depth, maxDisplayValue, entryMap, orderedValues,
    );
    if (frontier.length > 0) {
      countsByLevel.push(frontier.length);
    }
  }

  return new ReachableCatalog(entryMap, orderedValues, countsByLevel);
}

/** Solves unbounded-press microwave reachability under a fixed display ceiling. */
export class BoundedMicrowaveSolver
  implements Required<PuzzleSolver<readonly MicrowaveButton[], string, MicrowaveTraceStep>>
{
  private readonly maxDisplayValue: bigint;
  private readonly initialValue: bigint;

  constructor(maxDisplayValue: bigint, initialValue: bigint) {
    this.maxDisplayValue = maxDisplayValue;
    this.initialValue = initialValue;
    Object.freeze(this);
  }

  parse(raw: string): readonly MicrowaveButton[] {
    return parseMicrowaveButtons(raw);
  }

  solve(buttons: readonly MicrowaveButton[]): string {
    const catalog = exploreBoundedReachable(buttons, this.maxDisplayValue, this.initialValue);
    return catalog.sum.toString();
  }

  trace(
    buttons: readonly MicrowaveButton[],
    options?: TraceOptions,
  ): readonly MicrowaveTraceStep[] {
    const catalog = exploreBoundedReachable(buttons, this.maxDisplayValue, this.initialValue);
    return sampleCatalogTrace(catalog, buttons, catalog.maxDepth, options);
  }
}
