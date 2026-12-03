export const POLARITY_XOR = 32;
export const ALPHABET_SIZE = 26;
export const LOWER_A_CODE = 97;
export const TAIL_PREVIEW_LIMIT = 24;
export const DEFAULT_MAX_TRACE_STEPS = 80;
export const EXAMPLE_POLYMER_INPUT = 'dabAcCaCBAcCcaDA';
export const EXAMPLE_PART1_ANSWER = '10';
export const EXAMPLE_PART2_ANSWER = '4';

export interface UnitRemovalTrial {
  readonly unitType: string;
  readonly reactedLength: number;
}

export interface PolymerOptimizationResult {
  readonly bestUnitType: string;
  readonly bestLength: number;
  readonly trials: readonly UnitRemovalTrial[];
}

export interface PolymerTraceFrame {
  readonly stepIndex: number;
  readonly mode: 'react' | 'optimize';
  readonly scannedUnits: number;
  readonly totalUnits: number;
  readonly stackLength: number;
  readonly reactionCount: number;
  readonly tailPreview: string;
  readonly trials: readonly UnitRemovalTrial[];
  readonly bestUnitType: string | null;
  readonly bestLength: number | null;
}

function isAsciiLetterCode(code: number): boolean {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

function decodeAsciiBytes(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += String.fromCharCode(bytes[i]!);
  }
  return out;
}

/** Immutable wrapper around an ASCII letter polymer byte buffer. */
export class PolymerChain {
  private readonly bytes: Uint8Array;

  constructor(bytes: Uint8Array) {
    for (let i = 0; i < bytes.length; i += 1) {
      const code = bytes[i]!;
      if (!isAsciiLetterCode(code)) {
        throw new RangeError(`Invalid polymer byte code ${code} at index ${i}`);
      }
    }
    // Defensive copy without freezing the Uint8Array itself.
    this.bytes = Uint8Array.from(bytes);
  }

  get length(): number {
    return this.bytes.length;
  }

  unitAt(index: number): string {
    if (!Number.isInteger(index) || index < 0 || index >= this.bytes.length) {
      throw new RangeError(`Polymer index ${index} out of bounds for length ${this.bytes.length}`);
    }
    return String.fromCharCode(this.bytes[index]!);
  }

  copyBytes(): Uint8Array {
    return this.bytes.slice();
  }

  toString(): string {
    return decodeAsciiBytes(this.bytes);
  }
}
