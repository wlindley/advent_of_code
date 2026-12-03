const INT32_MIN = -2147483648;
const INT32_MAX = 2147483647;

/** Parses newline-separated signed 32-bit jump offsets into an immutable array. */
export function parseJumpOffsets(raw: string): readonly number[] {
  const offsets: number[] = [];
  for (const rawLine of raw.replace(/\r/g, '').split('\n')) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    if (!/^-?\d+$/.test(line)) {
      throw new Error(`Invalid jump offset: "${line}"`);
    }
    const value = Number(line) + 0;
    if (!Number.isSafeInteger(value) || value < INT32_MIN || value > INT32_MAX) {
      throw new RangeError(`Jump offset out of 32-bit signed integer range: "${line}"`);
    }
    offsets.push(value);
  }
  if (offsets.length === 0) {
    throw new Error('Input must contain at least one jump offset');
  }
  return Object.freeze(offsets);
}
