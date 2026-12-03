import { KNOT_RING_SIZE } from '../../shared/knotHash';

/** Parses a comma-separated list of integer twist lengths in `[0, KNOT_RING_SIZE]`. */
export function parseCommaLengths(raw: string): readonly number[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Knot lengths input must not be empty');
  }
  const tokens = trimmed.split(',');
  const lengths: number[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]!.trim();
    if (!/^\d+$/.test(token)) {
      throw new Error(`Invalid knot length token at index ${i}: ${token}`);
    }
    const value = Number(token);
    if (value > KNOT_RING_SIZE) {
      throw new RangeError(`Knot length ${value} exceeds ring size ${KNOT_RING_SIZE}`);
    }
    lengths.push(value);
  }
  return Object.freeze(lengths);
}
