import { countFrequencies, sampleTraceIndices } from '../../../shared/core';
import type {
  BoxChecksumEntry,
  BoxInventory,
  BoxMatchResult,
  InventoryTraceFrame,
} from './types';

/** Tallies letter frequencies in a box ID to detect exact 2x and 3x repetitions. */
export function inspectBoxId(id: string): BoxChecksumEntry {
  const counts = countFrequencies(id);
  const doubleLetters: string[] = [];
  const tripleLetters: string[] = [];
  for (const [letter, count] of counts) {
    if (count === 2) {
      doubleLetters.push(letter);
    } else if (count === 3) {
      tripleLetters.push(letter);
    }
  }
  return Object.freeze({
    id,
    hasDouble: doubleLetters.length > 0,
    hasTriple: tripleLetters.length > 0,
    doubleLetters: Object.freeze(doubleLetters),
    tripleLetters: Object.freeze(tripleLetters),
  });
}

/** Computes the Part 1 inventory checksum (boxes with 2x * boxes with 3x). */
export function computeInventoryChecksum(inventory: BoxInventory): number {
  let twos = 0;
  let threes = 0;
  for (let i = 0; i < inventory.boxIds.length; i += 1) {
    const entry = inspectBoxId(inventory.boxIds[i]!);
    if (entry.hasDouble) twos += 1;
    if (entry.hasTriple) threes += 1;
  }
  return twos * threes;
}

function validateEqualLengths(boxIds: readonly string[]): number {
  if (boxIds.length < 2) {
    throw new RangeError('Prototype pair search requires at least two box IDs');
  }
  const width = boxIds[0]!.length;
  for (let i = 1; i < boxIds.length; i += 1) {
    if (boxIds[i]!.length !== width) {
      throw new RangeError(`Box ID at index ${i} length ${boxIds[i]!.length} !== ${width}`);
    }
  }
  return width;
}

function findColumnMatch(boxIds: readonly string[], pos: number): BoxMatchResult | null {
  const seen = new Map<string, number>();
  for (let i = 0; i < boxIds.length; i += 1) {
    const id = boxIds[i]!;
    const wildcard = id.slice(0, pos) + id.slice(pos + 1);
    const prevIdx = seen.get(wildcard);
    if (prevIdx === undefined) {
      seen.set(wildcard, i);
    } else if (boxIds[prevIdx]! !== id) {
      // Ignore identical duplicates (Hamming distance 0); match only Hamming distance 1.
      return Object.freeze({
        firstIndex: prevIdx,
        secondIndex: i,
        firstId: boxIds[prevIdx]!,
        secondId: id,
        diffPos: pos,
        commonLetters: wildcard,
      });
    }
  }
  return null;
}

/** Finds the box pair differing by exactly one character in O(N * L) time. */
export function findPrototypeBoxPair(inventory: BoxInventory): BoxMatchResult {
  const width = validateEqualLengths(inventory.boxIds);
  for (let pos = 0; pos < width; pos += 1) {
    const match = findColumnMatch(inventory.boxIds, pos);
    if (match !== null) {
      return match;
    }
  }
  throw new RangeError('No pair of box IDs differs by exactly one character');
}

/** Captures bounded playback frames while scanning box IDs for 2x and 3x counts. */
export function traceChecksum(
  inventory: BoxInventory,
  maxSteps: number,
): readonly InventoryTraceFrame[] {
  const indices = sampleTraceIndices(inventory.count, maxSteps);
  const frames: InventoryTraceFrame[] = [];
  let twoCount = 0;
  let threeCount = 0;
  let sampleCursor = 0;
  for (let i = 0; i < inventory.count; i += 1) {
    const entry = inspectBoxId(inventory.boxIds[i]!);
    if (entry.hasDouble) twoCount += 1;
    if (entry.hasTriple) threeCount += 1;
    if (i === indices[sampleCursor]) {
      frames.push(
        Object.freeze({
          stepIndex: i,
          mode: 'checksum',
          scannedCount: i + 1,
          totalBoxes: inventory.count,
          currentId: entry.id,
          twoCount,
          threeCount,
          hasDouble: entry.hasDouble,
          hasTriple: entry.hasTriple,
          columnIndex: null,
          match: null,
        }),
      );
      sampleCursor += 1;
    }
  }
  return Object.freeze(frames);
}

/** Captures bounded column-scan frames ending at the matched Hamming-distance-1 pair. */
export function tracePrototypePair(
  inventory: BoxInventory,
  maxSteps: number,
): readonly InventoryTraceFrame[] {
  const match = findPrototypeBoxPair(inventory);
  const columns = sampleTraceIndices(match.diffPos + 1, maxSteps);
  const frames: InventoryTraceFrame[] = [];
  for (let k = 0; k < columns.length; k += 1) {
    const col = columns[k]!;
    const found = col === match.diffPos;
    frames.push(
      Object.freeze({
        stepIndex: col,
        mode: 'prototype-pair',
        scannedCount: inventory.count,
        totalBoxes: inventory.count,
        currentId: found ? match.secondId : match.firstId,
        twoCount: 0,
        threeCount: 0,
        hasDouble: false,
        hasTriple: false,
        columnIndex: col,
        match: found ? match : null,
      }),
    );
  }
  return Object.freeze(frames);
}
