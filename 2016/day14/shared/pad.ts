import {
  md5AsciiSingleBlock, md5WordsToAsciiHex, md5WordsToHex,
  sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parseSalt } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, RING_SIZE, WINDOW_SIZE,
  type ConfirmedKey, type HashStretchPolicy, type PadMode, type PadTraceFrame,
} from './types';

interface PadContext {
  readonly salt: string;
  readonly extraRounds: number;
  readonly buf: Uint8Array;
  readonly words: Uint32Array;
  readonly out: Uint32Array;
  readonly triples: Int8Array;
  readonly quints: Uint16Array;
  readonly quintCounts: Int32Array;
}

function createPadContext(salt: string, extraRounds: number): PadContext {
  return {
    salt, extraRounds,
    buf: new Uint8Array(64), words: new Uint32Array(16), out: new Uint32Array(4),
    triples: new Int8Array(RING_SIZE), quints: new Uint16Array(RING_SIZE), quintCounts: new Int32Array(16),
  };
}

function writeDecimalIndex(index: number, buf: Uint8Array, offset: number): number {
  if (index === 0) {
    buf[offset] = 48;
    return offset + 1;
  }
  let pos = offset;
  for (let n = index; n > 0; n = Math.floor(n / 10)) {
    buf[pos] = 48 + (n % 10);
    pos += 1;
  }
  for (let l = offset, r = pos - 1; l < r; l += 1, r -= 1) {
    const tmp = buf[l]!;
    buf[l] = buf[r]!;
    buf[r] = tmp;
  }
  return pos;
}

function computeDigest(ctx: PadContext, index: number): void {
  const { salt, extraRounds, buf, words, out } = ctx;
  for (let i = 0; i < salt.length; i += 1) buf[i] = salt.charCodeAt(i);
  const totalLen = writeDecimalIndex(index, buf, salt.length);
  md5AsciiSingleBlock(buf, totalLen, words, out);
  for (let round = 0; round < extraRounds; round += 1) {
    md5WordsToAsciiHex(out, buf);
    md5AsciiSingleBlock(buf, 32, words, out);
  }
}

/** Computes the 32-character lowercase hex digest for `(salt, index)` under a stretch policy. */
export function computePadHashHex(salt: string, index: number, policy: HashStretchPolicy): string {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError(`Hash index must be a non-negative integer, got ${index}`);
  }
  const ctx = createPadContext(salt, policy.extraStretchRounds);
  computeDigest(ctx, index);
  return md5WordsToHex(ctx.out);
}

function scanHashFeatures(buf: Uint8Array): number {
  let firstTriple = -1;
  let quintMask = 0;
  let prev = buf[0]!;
  let run = 1;
  for (let i = 1; i < 32; i += 1) {
    const byte = buf[i]!;
    if (byte === prev) {
      run += 1;
      const digit = byte <= 57 ? byte - 48 : byte - 87;
      if (run === 3 && firstTriple === -1) firstTriple = digit;
      if (run === 5) quintMask |= 1 << digit;
    } else {
      prev = byte;
      run = 1;
    }
  }
  return (quintMask << 5) | (firstTriple + 1);
}

function adjustQuintCounts(mask: number, delta: number, counts: Int32Array): void {
  for (let m = mask; m !== 0; m ^= m & -m) {
    const bit = 31 - Math.clz32(m & -m);
    counts[bit] = counts[bit]! + delta;
  }
}

function findConfirmingOffset(quints: Uint16Array, startIndex: number, digit: number): number {
  const bit = 1 << digit;
  let offset = 1;
  while ((quints[(startIndex + offset) % RING_SIZE]! & bit) === 0) offset += 1;
  return offset;
}

function recordHashSlot(ctx: PadContext, index: number, slot: number): number {
  computeDigest(ctx, index);
  md5WordsToAsciiHex(ctx.out, ctx.buf);
  const packed = scanHashFeatures(ctx.buf);
  ctx.triples[slot] = (packed & 31) - 1;
  const mask = packed >>> 5;
  ctx.quints[slot] = mask;
  return mask;
}

function buildConfirmedKey(ctx: PadContext, keyNumber: number, index: number, digit: number): ConfirmedKey {
  const confirmingIndex = index + findConfirmingOffset(ctx.quints, index, digit);
  computeDigest(ctx, index);
  const keyHash = md5WordsToHex(ctx.out);
  computeDigest(ctx, confirmingIndex);
  const confirmingHash = md5WordsToHex(ctx.out);
  return Object.freeze({ keyNumber, index, confirmingIndex, digitChar: digit.toString(16), keyHash, confirmingHash });
}

function collectConfirmedKeys(salt: string, extraRounds: number, targetKeyCount: number): readonly ConfirmedKey[] {
  const ctx = createPadContext(salt, extraRounds);
  recordHashSlot(ctx, 0, 0);
  for (let k = 1; k <= WINDOW_SIZE; k += 1) {
    adjustQuintCounts(recordHashSlot(ctx, k, k), 1, ctx.quintCounts);
  }
  const keys: ConfirmedKey[] = [];
  for (let i = 0; keys.length < targetKeyCount; i += 1) {
    const digit = ctx.triples[i % RING_SIZE]!;
    if (digit >= 0 && ctx.quintCounts[digit]! > 0) {
      keys.push(buildConfirmedKey(ctx, keys.length + 1, i, digit));
    }
    if (keys.length < targetKeyCount) {
      adjustQuintCounts(ctx.quints[(i + 1) % RING_SIZE]!, -1, ctx.quintCounts);
      const nextIdx = i + RING_SIZE;
      adjustQuintCounts(recordHashSlot(ctx, nextIdx, nextIdx % RING_SIZE), 1, ctx.quintCounts);
    }
  }
  return Object.freeze(keys);
}

function buildTraceFrames(keys: readonly ConfirmedKey[], limit: number): readonly PadTraceFrame[] {
  const sampled = sampleTraceIndices(keys.length, limit);
  return Object.freeze(sampled.map((keyIdx, step) => {
    const k = keys[keyIdx]!;
    return Object.freeze({
      step, totalKeys: keys.length, keyNumber: k.keyNumber, index: k.index,
      confirmingIndex: k.confirmingIndex, gap: k.confirmingIndex - k.index,
      digitChar: k.digitChar, keyHash: k.keyHash, confirmingHash: k.confirmingHash,
    });
  }));
}

/** Policy-driven sliding-window one-time pad solver and tracer for AoC 2016 Day 14. */
export class OneTimePadSolver implements PuzzleSolver<string, number, PadTraceFrame> {
  private readonly policy: HashStretchPolicy;
  private readonly targetCount: number;

  constructor(policy: HashStretchPolicy, targetKeyCount: number) {
    if (!Number.isInteger(policy.extraStretchRounds) || policy.extraStretchRounds < 0)
      throw new RangeError(`extraStretchRounds must be a non-negative integer, got ${policy.extraStretchRounds}`);
    if (!Number.isInteger(targetKeyCount) || targetKeyCount < 1)
      throw new RangeError(`targetKeyCount must be a positive integer, got ${targetKeyCount}`);
    this.policy = policy;
    this.targetCount = targetKeyCount;
  }

  get mode(): PadMode { return this.policy.mode; }
  get targetKeyCount(): number { return this.targetCount; }
  parse(rawInput: string): string { return parseSalt(rawInput); }

  solve(salt: string): number {
    const keys = collectConfirmedKeys(salt, this.policy.extraStretchRounds, this.targetCount);
    return keys[keys.length - 1]!.index;
  }

  trace(salt: string, options?: TraceOptions): readonly PadTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return buildTraceFrames(collectConfirmedKeys(salt, this.policy.extraStretchRounds, this.targetCount), limit);
  }
}
