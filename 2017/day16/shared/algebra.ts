import type { CompiledDance, DanceMove } from './types';

function validateDancerCount(count: number): void {
  if (!Number.isInteger(count) || count < 1 || count > 26) {
    throw new RangeError(`Dancer count must be an integer in 1..26, got ${count}`);
  }
}

function validateRepetitions(repetitions: number): void {
  if (!Number.isInteger(repetitions) || repetitions < 0) {
    throw new RangeError(`Repetitions must be a non-negative integer, got ${repetitions}`);
  }
}

function assertInRange(value: number, maxInclusive: number, label: string): void {
  if (value < 0 || value > maxInclusive) {
    throw new RangeError(`${label} must be in 0..${maxInclusive}, got ${value}`);
  }
}

export function identityPerm(count: number): Uint8Array {
  const perm = new Uint8Array(count);
  for (let i = 0; i < count; i += 1) {
    perm[i] = i;
  }
  return perm;
}

function swapBytes(arr: Uint8Array, i: number, j: number): void {
  const tmp = arr[i]!;
  arr[i] = arr[j]!;
  arr[j] = tmp;
}

function applyCompileMove(
  move: DanceMove,
  count: number,
  buf: Uint8Array,
  invName: Uint8Array,
  spinOffset: number,
): number {
  if (move.kind === 'spin') {
    assertInRange(move.size, count, 'Spin size');
    return (spinOffset + move.size) % count;
  }
  if (move.kind === 'exchange') {
    assertInRange(move.posA, count - 1, 'Exchange position');
    assertInRange(move.posB, count - 1, 'Exchange position');
    swapBytes(buf, (move.posA - spinOffset + count) % count, (move.posB - spinOffset + count) % count);
    return spinOffset;
  }
  assertInRange(move.nameA, count - 1, 'Partner index');
  assertInRange(move.nameB, count - 1, 'Partner index');
  swapBytes(invName, move.nameA, move.nameB);
  return spinOffset;
}

/** Compiles a dance sequence into commuting position and partner-name permutations. */
export function compileDance(moves: readonly DanceMove[], dancerCount: number): CompiledDance {
  validateDancerCount(dancerCount);
  const buf = identityPerm(dancerCount);
  const invName = identityPerm(dancerCount);
  let spinOffset = 0;

  for (const move of moves) {
    spinOffset = applyCompileMove(move, dancerCount, buf, invName, spinOffset);
  }

  const posPerm = new Uint8Array(dancerCount);
  const namePerm = new Uint8Array(dancerCount);
  for (let i = 0; i < dancerCount; i += 1) {
    posPerm[i] = buf[(i - spinOffset + dancerCount) % dancerCount]!;
    namePerm[invName[i]!] = i;
  }
  return Object.freeze({ count: dancerCount, posPerm, namePerm });
}

/** Computes composition `(a ∘ b)[i] = a[b[i]]`. */
export function composePerm(a: Uint8Array, b: Uint8Array): Uint8Array {
  if (a.length !== b.length) {
    throw new RangeError(`Permutation lengths must match: ${a.length} !== ${b.length}`);
  }
  const out = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i += 1) {
    out[i] = a[b[i]!]!;
  }
  return out;
}

/** Raises a permutation to `exponent >= 0` via binary exponentiation. */
export function powPerm(perm: Uint8Array, exponent: number): Uint8Array {
  validateRepetitions(exponent);
  let result = identityPerm(perm.length);
  let base = perm;
  let exp = exponent;

  while (exp > 0) {
    if ((exp & 1) === 1) {
      result = composePerm(result, base);
    }
    exp = Math.floor(exp / 2);
    if (exp > 0) {
      base = composePerm(base, base);
    }
  }
  return result;
}

/** Formats the combined position and name permutations into lowercase dancer letters. */
export function formatLineup(posPerm: Uint8Array, namePerm: Uint8Array): string {
  if (posPerm.length !== namePerm.length) {
    throw new RangeError(`Permutation lengths must match: ${posPerm.length} !== ${namePerm.length}`);
  }
  const chars = new Array<string>(posPerm.length);
  for (let i = 0; i < posPerm.length; i += 1) {
    chars[i] = String.fromCharCode(97 + namePerm[posPerm[i]!]!);
  }
  return chars.join('');
}

/** Executes `repetitions` full dances in `O(M + N log K)` time. */
export function runDances(
  moves: readonly DanceMove[],
  dancerCount: number,
  repetitions: number,
): string {
  validateRepetitions(repetitions);
  const compiled = compileDance(moves, dancerCount);
  const posPow = powPerm(compiled.posPerm, repetitions);
  const namePow = powPerm(compiled.namePerm, repetitions);
  return formatLineup(posPow, namePow);
}
