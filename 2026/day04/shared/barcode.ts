import { findMinimumPeriod } from './periodScan';
import { DEFAULT_FILL_COLOR, type BarcodePeriodResult } from './types';

const BARCODE_LINE_RE = /^[roygbv?]+$/;
const RESIDUE_CONFLICT = '!';

function assertPeriodRange(period: number, maxLength: number): void {
  if (!Number.isInteger(period) || period < 1 || period > maxLength) {
    throw new RangeError(`Period must be an integer in 1..${maxLength}, got ${period}`);
  }
}

function findResidueColor(raw: string, period: number, residue: number): string | null {
  let known: string | null = null;
  for (let i = residue; i < raw.length; i += period) {
    const ch = raw[i]!;
    if (ch === '?') continue;
    if (known === null) {
      known = ch;
    } else if (known !== ch) {
      return RESIDUE_CONFLICT;
    }
  }
  return known;
}

/** Immutable damaged rainbow barcode value object. */
export class DamagedBarcode {
  readonly raw: string;

  private constructor(raw: string) {
    this.raw = raw;
    Object.freeze(this);
  }

  /** Parses and validates one trimmed barcode line over `{r,o,y,g,b,v,?}`. */
  static parse(line: string): DamagedBarcode {
    const trimmed = line.trim();
    if (!BARCODE_LINE_RE.test(trimmed)) {
      throw new SyntaxError(
        trimmed.length === 0
          ? 'Barcode line must not be empty'
          : `Invalid barcode symbols in "${trimmed}"`,
      );
    }
    return new DamagedBarcode(trimmed);
  }

  get length(): number {
    return this.raw.length;
  }

  get wildcardCount(): number {
    let count = 0;
    for (let i = 0; i < this.raw.length; i += 1) {
      if (this.raw[i] === '?') count += 1;
    }
    return count;
  }

  get knownCount(): number {
    return this.raw.length - this.wildcardCount;
  }

  /** Returns true iff every residue class mod `period` has at most one known color. */
  isValidPeriod(period: number): boolean {
    assertPeriodRange(period, this.raw.length);
    for (let r = 0; r < period; r += 1) {
      if (findResidueColor(this.raw, period, r) === RESIDUE_CONFLICT) {
        return false;
      }
    }
    return true;
  }

  /** Builds a length-`period` seed pattern matching all known positions, filling all-`?` residues with `DEFAULT_FILL_COLOR`. */
  buildPattern(period: number): string {
    assertPeriodRange(period, this.raw.length);
    let pattern = '';
    for (let r = 0; r < period; r += 1) {
      const color = findResidueColor(this.raw, period, r);
      if (color === RESIDUE_CONFLICT) {
        throw new Error(`Period ${period} causes a color conflict at residue ${r}`);
      }
      pattern += color ?? DEFAULT_FILL_COLOR;
    }
    return pattern;
  }

  /** Repeats `pattern` cyclically and truncates to `this.length`. */
  reconstruct(pattern: string): string {
    if (pattern.length === 0) {
      throw new RangeError('Pattern must be non-empty');
    }
    const repeats = Math.ceil(this.raw.length / pattern.length);
    return pattern.repeat(repeats).slice(0, this.raw.length);
  }

  /** Finds the minimum valid period and returns the reconstructed barcode result. */
  shortestProgram(): BarcodePeriodResult {
    const minPeriod = findMinimumPeriod(this.raw);
    const pattern = this.buildPattern(minPeriod);
    return Object.freeze({
      raw: this.raw,
      minPeriod,
      pattern,
      repaired: this.reconstruct(pattern),
      knownCount: this.knownCount,
      wildcardCount: this.wildcardCount,
    });
  }
}

/** Parses non-empty lines from raw puzzle input into immutable `DamagedBarcode` instances. */
export function parseBarcodes(input: string): readonly DamagedBarcode[] {
  const barcodes: DamagedBarcode[] = [];
  for (const line of input.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;
    barcodes.push(DamagedBarcode.parse(trimmed));
  }
  if (barcodes.length === 0) {
    throw new SyntaxError('Puzzle input must contain at least one barcode line');
  }
  return Object.freeze(barcodes);
}
