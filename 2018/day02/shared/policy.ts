import {
  computeInventoryChecksum,
  findPrototypeBoxPair,
  traceChecksum,
  tracePrototypePair,
} from './inventory';
import type { BoxInventory, InventoryTraceFrame } from './types';

export interface InventoryPolicy<TAnswer> {
  readonly id: 'checksum' | 'prototype-pair';
  readonly label: string;
  solve(inventory: BoxInventory): TAnswer;
  trace(inventory: BoxInventory, maxSteps: number): readonly InventoryTraceFrame[];
}

/** Part 1 policy: multiply counts of box IDs with exact 2x and 3x letter repeats. */
export const CHECKSUM_POLICY: InventoryPolicy<number> = Object.freeze({
  id: 'checksum',
  label: 'Checksum Scan',
  solve: computeInventoryChecksum,
  trace: traceChecksum,
});

function solvePrototypePair(inventory: BoxInventory): string {
  return findPrototypeBoxPair(inventory).commonLetters;
}

/** Part 2 policy: extract common letters of the Hamming-distance-1 prototype pair. */
export const PROTOTYPE_PAIR_POLICY: InventoryPolicy<string> = Object.freeze({
  id: 'prototype-pair',
  label: 'Prototype Pair',
  solve: solvePrototypePair,
  trace: tracePrototypePair,
});
