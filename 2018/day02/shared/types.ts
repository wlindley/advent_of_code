export const DEFAULT_MAX_TRACE_STEPS = 120;
export const EXAMPLE_PART1_INPUT = 'abcdef\nbababc\nabbcde\nabcccd\naabcdd\nabcdee\nababab';
export const EXAMPLE_PART1_ANSWER = '12';
export const EXAMPLE_PART2_INPUT = 'abcde\nfghij\nklmno\npqrst\nfguij\naxcye\nwvxyz';
export const EXAMPLE_PART2_ANSWER = 'fgij';

const BOX_ID_PATTERN = /^[a-z]+$/;

/** Immutable collection of validated lowercase ASCII box identifiers. */
export class BoxInventory {
  readonly boxIds: readonly string[];

  constructor(boxIds: readonly string[]) {
    if (boxIds.length === 0) {
      throw new RangeError('BoxInventory requires at least one box ID');
    }
    for (let i = 0; i < boxIds.length; i += 1) {
      const id = boxIds[i]!;
      if (!BOX_ID_PATTERN.test(id)) {
        throw new SyntaxError(`Invalid box ID at index ${i}: "${id}"`);
      }
    }
    this.boxIds = Object.freeze([...boxIds]);
    Object.freeze(this);
  }

  /** Total number of boxes in the inventory (derived dynamically). */
  get count(): number {
    return this.boxIds.length;
  }
}

export interface BoxChecksumEntry {
  readonly id: string;
  readonly hasDouble: boolean;
  readonly hasTriple: boolean;
  readonly doubleLetters: readonly string[];
  readonly tripleLetters: readonly string[];
}

export interface BoxMatchResult {
  readonly firstIndex: number;
  readonly secondIndex: number;
  readonly firstId: string;
  readonly secondId: string;
  readonly diffPos: number;
  readonly commonLetters: string;
}

export interface InventoryTraceFrame {
  readonly stepIndex: number;
  readonly mode: 'checksum' | 'prototype-pair';
  readonly scannedCount: number;
  readonly totalBoxes: number;
  readonly currentId: string;
  readonly twoCount: number;
  readonly threeCount: number;
  readonly hasDouble: boolean;
  readonly hasTriple: boolean;
  readonly columnIndex: number | null;
  readonly match: BoxMatchResult | null;
}
