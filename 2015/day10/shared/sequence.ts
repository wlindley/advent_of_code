import {
  PREVIEW_LIMIT,
  type DigitBreakdown,
  type LookAndSayResult,
  type LookAndSayStep,
} from './types';

const ASCII_ZERO = 48;

/** Parses a decimal digit string into a compact `Uint8Array` of values `0..9`. */
export function parseSeedDigits(input: string): Uint8Array {
  const trimmed = input.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new Error('Look-and-Say input must be a non-empty string of decimal digits (0-9)');
  }
  const out = new Uint8Array(trimmed.length);
  for (let i = 0; i < trimmed.length; i += 1) {
    out[i] = trimmed.charCodeAt(i) - ASCII_ZERO;
  }
  return out;
}

function writeCountDigits(out: Uint8Array, offset: number, count: number): number {
  if (count < 10) {
    out[offset] = count;
    return offset + 1;
  }
  const text = String(count);
  for (let i = 0; i < text.length; i += 1) {
    out[offset + i] = text.charCodeAt(i) - ASCII_ZERO;
  }
  return offset + text.length;
}

/** Computes one Look-and-Say generation over packed `0..9` digit bytes. */
export function lookAndSayStep(src: Uint8Array): Uint8Array {
  if (src.length === 0) {
    throw new Error('Cannot step an empty digit sequence');
  }
  // A run of length L emits digits(L) + 1 <= 2 * L bytes, so 2 * src.length is always sufficient.
  const out = new Uint8Array(src.length * 2);
  let writePos = 0;
  let runStart = 0;
  while (runStart < src.length) {
    const digit = src[runStart]!;
    let runEnd = runStart + 1;
    while (runEnd < src.length && src[runEnd] === digit) {
      runEnd += 1;
    }
    writePos = writeCountDigits(out, writePos, runEnd - runStart);
    out[writePos] = digit;
    writePos += 1;
    runStart = runEnd;
  }
  return out.subarray(0, writePos);
}

/** Formats up to `limit` leading digits from `digits` as an ASCII string. */
export function formatDigitPrefix(digits: Uint8Array, limit: number): string {
  const count = Math.min(digits.length, Math.max(0, limit));
  let result = '';
  for (let i = 0; i < count; i += 1) {
    result += String(digits[i]!);
  }
  return result;
}

/** Counts occurrences of digits `1`, `2`, `3`, and all other digits in `digits`. */
export function countDigitBreakdown(digits: Uint8Array): DigitBreakdown {
  let ones = 0;
  let twos = 0;
  let threes = 0;
  let others = 0;
  for (let i = 0; i < digits.length; i += 1) {
    const digit = digits[i]!;
    if (digit === 1) ones += 1;
    else if (digit === 2) twos += 1;
    else if (digit === 3) threes += 1;
    else others += 1;
  }
  return Object.freeze({ ones, twos, threes, others });
}

function buildStepSnapshot(
  digits: Uint8Array,
  round: number,
  totalRounds: number,
  prevLength: number | null,
): LookAndSayStep {
  return Object.freeze({
    stepIndex: round,
    round,
    totalRounds,
    length: digits.length,
    growthRatio: prevLength === null ? null : digits.length / prevLength,
    digits: countDigitBreakdown(digits),
    prefixPreview: formatDigitPrefix(digits, PREVIEW_LIMIT),
    truncated: digits.length > PREVIEW_LIMIT,
  });
}

/** Runs `rounds` Look-and-Say steps from `seed` and returns frozen per-round snapshots. */
export function runLookAndSay(seed: Uint8Array, rounds: number): LookAndSayResult {
  if (!Number.isInteger(rounds) || rounds < 0) {
    throw new RangeError(`rounds must be a non-negative integer, got ${rounds}`);
  }
  if (seed.length === 0) {
    throw new Error('Seed digit sequence must not be empty');
  }
  let current = seed;
  const steps: LookAndSayStep[] = [buildStepSnapshot(current, 0, rounds, null)];
  for (let round = 1; round <= rounds; round += 1) {
    const prevLength = current.length;
    current = lookAndSayStep(current);
    steps.push(buildStepSnapshot(current, round, rounds, prevLength));
  }
  return Object.freeze({
    finalLength: current.length,
    rounds,
    steps: Object.freeze(steps),
  });
}
