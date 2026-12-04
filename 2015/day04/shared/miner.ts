import {
  md5AsciiSingleBlock,
  md5WordsToHex,
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseSecretKey } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, type AdventCoinInput, type MiningFrame } from './types';

/** Little-endian word0 bitmasks verifying `0..8` leading hex `'0'` characters. */
export const ZERO_PREFIX_MASKS = Object.freeze([
  0x00000000,
  0x000000f0,
  0x000000ff,
  0x0000f0ff,
  0x0000ffff,
  0x00f0ffff,
  0x00ffffff,
  0xf0ffffff,
  0xffffffff,
] as const);

const NIBBLE_SHIFTS = [4, 0, 12, 8, 20, 16, 28, 24] as const;

/** Counts leading hex `'0'` nibbles (`0..8`) in little-endian MD5 digest `word0`. */
export function countLeadingZeroNibbles(word0: number): number {
  for (let i = 0; i < 8; i += 1) {
    if (((word0 >>> NIBBLE_SHIFTS[i]!) & 0xf) !== 0) return i;
  }
  return 8;
}

function writeKeyPrefix(secretKey: string, buf: Uint8Array): number {
  for (let i = 0; i < secretKey.length; i += 1) {
    buf[i] = secretKey.charCodeAt(i);
  }
  buf[secretKey.length] = 0x31;
  return secretKey.length + 1;
}

/** Increments decimal ASCII digits at `buf[keyLen..totalLen - 1]` in-place without allocations. */
function incrementAsciiDigits(buf: Uint8Array, keyLen: number, totalLen: number): number {
  for (let i = totalLen - 1; i >= keyLen; i -= 1) {
    const next = buf[i]! + 1;
    if (next <= 0x39) {
      buf[i] = next;
      return totalLen;
    }
    buf[i] = 0x30;
  }
  buf[keyLen] = 0x31;
  buf[totalLen] = 0x30;
  return totalLen + 1;
}

function buildSampledFrames(rawFrames: readonly MiningFrame[], maxSteps: number): readonly MiningFrame[] {
  if (rawFrames.length <= maxSteps) return Object.freeze(rawFrames);
  const indices = sampleTraceIndices(rawFrames.length, maxSteps);
  const sampled = indices.map((srcIdx, stepIndex) => {
    const frame = rawFrames[srcIdx]!;
    return Object.freeze({ ...frame, stepIndex });
  });
  return Object.freeze(sampled);
}

function pushMilestoneFrame(
  rawFrames: MiningFrame[],
  nonce: number,
  out: Uint32Array,
  leadingZeros: number,
  targetZeros: number,
  bestZerosSoFar: number,
  found: boolean,
): void {
  rawFrames.push(
    Object.freeze({
      stepIndex: rawFrames.length,
      nonce,
      digest: md5WordsToHex(out),
      leadingZeros,
      targetZeros,
      bestZerosSoFar,
      found,
    }),
  );
}

/** Zero-allocation MD5 prefix miner parameterized by required leading hex `'0'` count. */
export class AdventCoinSolver implements PuzzleSolver<AdventCoinInput, string, MiningFrame> {
  readonly targetZeros: number;
  readonly maxNonce: number;

  constructor(targetZeros: number, maxNonce: number) {
    if (!Number.isInteger(targetZeros) || targetZeros < 1 || targetZeros > 8) {
      throw new RangeError(`targetZeros must be an integer in 1..8, got ${targetZeros}`);
    }
    this.targetZeros = targetZeros;
    this.maxNonce = validateMaxSteps(maxNonce, maxNonce);
  }

  parse(raw: string): AdventCoinInput {
    return parseSecretKey(raw);
  }

  solve(input: AdventCoinInput): string {
    const buf = new Uint8Array(55);
    const words = new Uint32Array(16);
    const out = new Uint32Array(4);
    const keyLen = input.secretKey.length;
    const mask = ZERO_PREFIX_MASKS[this.targetZeros]!;
    let totalLen = writeKeyPrefix(input.secretKey, buf);

    for (let nonce = 1; nonce <= this.maxNonce; nonce += 1) {
      md5AsciiSingleBlock(buf, totalLen, words, out);
      if (((out[0]! & mask) >>> 0) === 0) return String(nonce);
      totalLen = incrementAsciiDigits(buf, keyLen, totalLen);
    }
    throw new RangeError(`No nonce with ${this.targetZeros} leading zeros found within maxNonce=${this.maxNonce}`);
  }

  trace(input: AdventCoinInput, options?: TraceOptions): readonly MiningFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const buf = new Uint8Array(55);
    const words = new Uint32Array(16);
    const out = new Uint32Array(4);
    const mask = ZERO_PREFIX_MASKS[this.targetZeros]!;
    const nearMissThreshold = Math.max(1, this.targetZeros - 2);
    const rawFrames: MiningFrame[] = [];
    let totalLen = writeKeyPrefix(input.secretKey, buf);
    let bestZerosSoFar = 0;

    for (let nonce = 1; nonce <= this.maxNonce; nonce += 1) {
      md5AsciiSingleBlock(buf, totalLen, words, out);
      const leadingZeros = countLeadingZeroNibbles(out[0]!);
      const improved = leadingZeros > bestZerosSoFar;
      if (improved) bestZerosSoFar = leadingZeros;
      const found = ((out[0]! & mask) >>> 0) === 0;
      const nearMiss = leadingZeros >= nearMissThreshold && rawFrames.length < limit * 2;
      if (nonce === 1 || found || improved || nearMiss) {
        pushMilestoneFrame(rawFrames, nonce, out, leadingZeros, this.targetZeros, bestZerosSoFar, found);
      }
      if (found) return buildSampledFrames(rawFrames, limit);
      totalLen = incrementAsciiDigits(buf, input.secretKey.length, totalLen);
    }
    throw new RangeError(`No nonce with ${this.targetZeros} leading zeros found within maxNonce=${this.maxNonce}`);
  }
}
