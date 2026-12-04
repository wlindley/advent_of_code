import type { BarcodeColor, PeriodConflict } from './types';

const QUESTION_CODE = 63; // '?'

export interface KnownPositions {
  readonly indices: Int32Array;
  readonly colors: Uint8Array;
}

/** Extracts indices and ASCII byte codes for all known (non-`?`) positions. */
export function extractKnownPositions(raw: string): KnownPositions {
  let count = 0;
  for (let i = 0; i < raw.length; i += 1) {
    if (raw.charCodeAt(i) !== QUESTION_CODE) count += 1;
  }
  const indices = new Int32Array(count);
  const colors = new Uint8Array(count);
  let cursor = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    if (code !== QUESTION_CODE) {
      indices[cursor] = i;
      colors[cursor] = code;
      cursor += 1;
    }
  }
  return Object.freeze({ indices, colors });
}

/**
 * Checks whether `period` induces a color conflict across `known` positions.
 * Uses `stamp[r] === period` to avoid zeroing scratch arrays between probes.
 */
export function findPeriodConflict(
  known: KnownPositions,
  period: number,
  stamp: Int32Array,
  seenColor: Uint8Array,
  seenIndex: Int32Array,
): PeriodConflict | null {
  if (!Number.isInteger(period) || period < 1 || period > stamp.length) {
    throw new RangeError(`Period must be an integer in 1..${stamp.length}, got ${period}`);
  }
  const { indices, colors } = known;
  for (let i = 0; i < indices.length; i += 1) {
    const idx = indices[i]!;
    const ch = colors[i]!;
    const r = idx % period;
    if (stamp[r] !== period) {
      stamp[r] = period;
      seenColor[r] = ch;
      seenIndex[r] = idx;
    } else if (seenColor[r] !== ch) {
      return Object.freeze({
        residue: r,
        firstIndex: seenIndex[r]!,
        secondIndex: idx,
        firstColor: String.fromCharCode(seenColor[r]!) as BarcodeColor,
        secondColor: String.fromCharCode(ch) as BarcodeColor,
      });
    }
  }
  return null;
}

/** Finds the minimum valid period `1 <= p <= raw.length` using reusable stamp buffers. */
export function findMinimumPeriod(raw: string): number {
  if (raw.length === 0) {
    throw new RangeError('Barcode must not be empty');
  }
  const known = extractKnownPositions(raw);
  const stamp = new Int32Array(raw.length);
  const seenColor = new Uint8Array(raw.length);
  const seenIndex = new Int32Array(raw.length);
  for (let p = 1; p < raw.length; p += 1) {
    if (findPeriodConflict(known, p, stamp, seenColor, seenIndex) === null) {
      return p;
    }
  }
  return raw.length;
}
