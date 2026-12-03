/** Euclidean modulo returning a non-negative integer in [0, divisor). */
export function euclideanMod(dividend: number, divisor: number): number {
  if (!Number.isSafeInteger(dividend)) {
    throw new RangeError('dividend must be a safe integer');
  }
  if (!Number.isSafeInteger(divisor) || divisor <= 0) {
    throw new RangeError('divisor must be a positive safe integer');
  }
  const r = dividend % divisor;
  return r < 0 ? r + divisor : r === 0 ? 0 : r;
}

/**
 * Exact top-53-bit base-2 logarithm of a positive `bigint`.
 * Avoids `Number(big)` overflow to `Infinity` for values past `2^1024`.
 */
export function bigintLog2(value: bigint): number {
  if (value <= 0n) {
    throw new RangeError(`bigintLog2 requires a positive BigInt, got ${value}`);
  }
  const shift = Math.max(0, value.toString(2).length - 53);
  return shift + Math.log2(Number(value >> BigInt(shift)));
}

/** Exact floor integer square root `floor(sqrt(n))` for non-negative `bigint`s. */
export function bigintIsqrt(n: bigint): bigint {
  if (n < 0n) {
    throw new RangeError(`bigintIsqrt requires a non-negative BigInt, got ${n}`);
  }
  if (n < 2n) return n;

  // Seed strictly above sqrt(n) so Newton iteration decreases monotonically to floor(sqrt(n)).
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
  let next = (x + n / x) >> 1n;
  while (next < x) {
    x = next;
    next = (x + n / x) >> 1n;
  }
  return x;
}

const COMPACT_BIGINT_UNITS: ReadonlyArray<readonly [bigint, string]> = [
  [1_000_000_000_000_000n, 'Q'],
  [1_000_000_000_000n, 'T'],
  [1_000_000_000n, 'B'],
  [1_000_000n, 'M'],
  [1_000n, 'K'],
];

/** Formats an arbitrary-precision `bigint` with K/M/B/T/Q suffixes or scientific notation past `10^18`. */
export function formatCompactBigInt(value: bigint): string {
  if (value < 0n) return `-${formatCompactBigInt(-value)}`;
  const digits = value.toString();
  if (digits.length >= 19) {
    return `${digits[0]}.${digits.slice(1, 3)}e${digits.length - 1}`;
  }
  for (const [unit, suffix] of COMPACT_BIGINT_UNITS) {
    if (value >= unit) {
      const whole = value / unit;
      const tenths = ((value % unit) * 10n) / unit;
      return tenths === 0n ? `${whole}${suffix}` : `${whole}.${tenths}${suffix}`;
    }
  }
  return digits;
}

/** Branch-free 32-bit SWAR population count (`0..32`) for unsigned 32-bit bitmasks. */
export function popcount32(mask: number): number {
  let x = mask >>> 0;
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}
