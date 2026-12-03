export const KNOT_RING_SIZE = 256;
export const KNOT_HASH_ROUNDS = 64;
export const KNOT_BLOCK_SIZE = 16;
export const KNOT_HASH_SUFFIX: readonly number[] = Object.freeze([17, 31, 73, 47, 23]);

export interface KnotRingState {
  readonly ring: readonly number[];
  readonly position: number;
  readonly skip: number;
}

/** Reverses `length` elements in-place on `ring` starting at `start` (wrapping modulo `ring.length`). */
export function reverseCircularSpan(ring: number[], start: number, length: number): void {
  const n = ring.length;
  const half = Math.floor(length / 2);
  for (let i = 0; i < half; i += 1) {
    const left = (start + i) % n;
    const right = (start + length - 1 - i) % n;
    const tmp = ring[left]!;
    ring[left] = ring[right]!;
    ring[right] = tmp;
  }
}

/** Validates `length`, reverses the circular span, and returns the next `{ position, skip }`. */
export function applyKnotStep(
  ring: number[],
  position: number,
  skip: number,
  length: number,
): { readonly position: number; readonly skip: number } {
  if (!Number.isInteger(length) || length < 0 || length > ring.length) {
    throw new RangeError(`Invalid knot twist length ${length} for ring size ${ring.length}`);
  }
  reverseCircularSpan(ring, position, length);
  return Object.freeze({
    position: (position + length + skip) % ring.length,
    skip: skip + 1,
  });
}

/** Executes `rounds` knot-tying rounds over `lengths` on a fresh `[0..ringSize-1]` ring. */
export function runKnotRounds(
  lengths: readonly number[],
  ringSize: number,
  rounds: number,
): KnotRingState {
  if (!Number.isInteger(ringSize) || ringSize < 1) {
    throw new RangeError(`ringSize must be a positive integer, got ${ringSize}`);
  }
  if (!Number.isInteger(rounds) || rounds < 1) {
    throw new RangeError(`rounds must be a positive integer, got ${rounds}`);
  }
  const ring = Array.from({ length: ringSize }, (_, i) => i);
  let position = 0;
  let skip = 0;
  for (let round = 0; round < rounds; round += 1) {
    for (let i = 0; i < lengths.length; i += 1) {
      const next = applyKnotStep(ring, position, skip, lengths[i]!);
      position = next.position;
      skip = next.skip;
    }
  }
  return Object.freeze({ ring: Object.freeze(ring), position, skip });
}

/** Trims outer whitespace/newlines, encodes ASCII byte codes, and appends the standard suffix. */
export function asciiToKnotLengths(input: string): readonly number[] {
  const trimmed = input.trim();
  const bytes: number[] = [];
  for (let i = 0; i < trimmed.length; i += 1) {
    const code = trimmed.charCodeAt(i);
    if (code > 255) {
      throw new RangeError(`Non-byte character code ${code} at index ${i}`);
    }
    bytes.push(code);
  }
  bytes.push(...KNOT_HASH_SUFFIX);
  return Object.freeze(bytes);
}

/** Reduces a 256-element sparse hash into 16 XORed dense-hash bytes. */
export function computeDenseHash(sparse: readonly number[]): readonly number[] {
  if (sparse.length !== KNOT_RING_SIZE) {
    throw new RangeError(`Sparse hash must have ${KNOT_RING_SIZE} elements, got ${sparse.length}`);
  }
  const dense: number[] = [];
  for (let block = 0; block < KNOT_BLOCK_SIZE; block += 1) {
    let acc = 0;
    const base = block * KNOT_BLOCK_SIZE;
    for (let offset = 0; offset < KNOT_BLOCK_SIZE; offset += 1) {
      acc ^= sparse[base + offset]!;
    }
    dense.push(acc);
  }
  return Object.freeze(dense);
}

/** Formats dense hash bytes as a lowercase hexadecimal digest string. */
export function formatDenseHashHex(dense: readonly number[]): string {
  return dense.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Computes the 16-byte Knot Hash digest for an arbitrary ASCII string. */
export function knotHashBytes(input: string): readonly number[] {
  const lengths = asciiToKnotLengths(input);
  const state = runKnotRounds(lengths, KNOT_RING_SIZE, KNOT_HASH_ROUNDS);
  return computeDenseHash(state.ring);
}

/** Computes the 32-character lowercase hexadecimal Knot Hash digest for an ASCII string. */
export function knotHashHex(input: string): string {
  return formatDenseHashHex(knotHashBytes(input));
}
