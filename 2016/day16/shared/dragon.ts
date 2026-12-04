import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseSeed } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MAX_DISK_LENGTH,
  PREVIEW_BIT_LIMIT,
  type DragonFactorization,
  type DragonTraceFrame,
} from './types';

interface StreamTables {
  readonly seed: string;
  readonly revInv: string;
  readonly seedPrefix: Uint8Array;
  readonly revInvPrefix: Uint8Array;
  readonly chunkLen: number;
  readonly seedFull: number;
  readonly revInvFull: number;
}

interface SweepCursor {
  chunkIdx: number;
  chunkStart: number;
  completedParity: number;
  prevBoundaryParity: number;
}

function validateDiskLength(diskLength: number): void {
  if (!Number.isInteger(diskLength) || diskLength < 1 || diskLength > MAX_DISK_LENGTH) {
    throw new RangeError(`diskLength must be an integer in [1, ${MAX_DISK_LENGTH}], got ${diskLength}`);
  }
}

/** Factors `diskLength = oddLen * 2^rounds` with `blockSize = 2^rounds`. */
export function factorDiskLength(diskLength: number): DragonFactorization {
  validateDiskLength(diskLength);
  let oddLen = diskLength;
  let blockSize = 1;
  let rounds = 0;
  while ((oddLen & 1) === 0) {
    oddLen >>>= 1;
    blockSize *= 2;
    rounds += 1;
  }
  return Object.freeze({ oddLen, blockSize, rounds });
}

/** Returns the `c`-th paperfolding separator bit (`0` or `1`) in the infinite dragon curve. */
export function dragonSeparatorBit(chunkIndex: number): 0 | 1 {
  const n = chunkIndex + 1;
  return (n & ((n & -n) << 1)) !== 0 ? 1 : 0;
}

function invertAndReverseSeed(seed: string): string {
  const out = new Array<string>(seed.length);
  for (let i = 0; i < seed.length; i += 1) {
    out[i] = seed.charAt(seed.length - 1 - i) === '0' ? '1' : '0';
  }
  return out.join('');
}

function buildPrefixParity(bits: string): Uint8Array {
  const prefix = new Uint8Array(bits.length + 1);
  for (let i = 0; i < bits.length; i += 1) {
    prefix[i + 1] = prefix[i]! ^ (bits.charCodeAt(i) === 49 ? 1 : 0);
  }
  return prefix;
}

function prepareStreamTables(seed: string): StreamTables {
  const revInv = invertAndReverseSeed(seed);
  const seedPrefix = buildPrefixParity(seed);
  const revInvPrefix = buildPrefixParity(revInv);
  return {
    seed,
    revInv,
    seedPrefix,
    revInvPrefix,
    chunkLen: seed.length + 1,
    seedFull: seedPrefix[seed.length]!,
    revInvFull: revInvPrefix[seed.length]!,
  };
}

function dragonBitAt(tables: StreamTables, index: number): '0' | '1' {
  const c = Math.floor(index / tables.chunkLen);
  const offset = index - c * tables.chunkLen;
  if (offset === tables.seed.length) return dragonSeparatorBit(c) === 1 ? '1' : '0';
  return ((c & 1) === 0 ? tables.seed : tables.revInv).charAt(offset) as '0' | '1';
}

function extractPreviewBits(tables: StreamTables, blockStart: number, blockEnd: number): string {
  const limit = Math.min(blockEnd, blockStart + PREVIEW_BIT_LIMIT);
  const chars = new Array<string>(limit - blockStart);
  for (let i = blockStart; i < limit; i += 1) {
    chars[i - blockStart] = dragonBitAt(tables, i);
  }
  return chars.join('');
}

function nextBlockParity(cursor: SweepCursor, end: number, tables: StreamTables): 0 | 1 {
  while (cursor.chunkStart + tables.chunkLen <= end) {
    const chunkParity = (cursor.chunkIdx & 1) === 0 ? tables.seedFull : tables.revInvFull;
    cursor.completedParity ^= chunkParity ^ dragonSeparatorBit(cursor.chunkIdx);
    cursor.chunkIdx += 1;
    cursor.chunkStart += tables.chunkLen;
  }
  const rem = end - cursor.chunkStart;
  const partialParity = (cursor.chunkIdx & 1) === 0 ? tables.seedPrefix[rem]! : tables.revInvPrefix[rem]!;
  const boundaryParity = cursor.completedParity ^ partialParity;
  const blockParity = (boundaryParity ^ cursor.prevBoundaryParity) as 0 | 1;
  cursor.prevBoundaryParity = boundaryParity;
  return blockParity;
}

function executeChecksumSweep(seed: string, diskLength: number, collectSamples: readonly number[]) {
  const { oddLen, blockSize, rounds } = factorDiskLength(diskLength);
  const tables = prepareStreamTables(seed);
  const checksumChars = new Array<string>(oddLen);
  const frames: DragonTraceFrame[] = [];
  const cursor: SweepCursor = { chunkIdx: 0, chunkStart: 0, completedParity: 0, prevBoundaryParity: 0 };
  let samplePos = 0;

  for (let j = 0; j < oddLen; j += 1) {
    const blockStart = j * blockSize;
    const blockEnd = blockStart + blockSize;
    const blockParity = nextBlockParity(cursor, blockEnd, tables);
    const checksumBit: '0' | '1' = (rounds === 0 ? blockParity : blockParity ^ 1) === 1 ? '1' : '0';
    checksumChars[j] = checksumBit;
    if (samplePos < collectSamples.length && collectSamples[samplePos] === j) {
      frames.push(Object.freeze({
        step: samplePos, totalBlocks: oddLen, blockIndex: j, blockStart, blockEnd, blockSize,
        reductionRounds: rounds, blockParity, checksumBit,
        checksumSoFar: checksumChars.slice(0, j + 1).join(''),
        previewBits: extractPreviewBits(tables, blockStart, blockEnd),
      }));
      samplePos += 1;
    }
  }
  return { checksum: checksumChars.join(''), frames: Object.freeze(frames) };
}

/** Computes the exact AoC 2016 Day 16 dragon checksum in O(diskLength / L) time and O(L) memory. */
export function computeDragonChecksum(seed: string, diskLength: number): string {
  return executeChecksumSweep(parseSeed(seed), diskLength, []).checksum;
}

/** Parameterized AoC 2016 Day 16 solver computing dragon checksums for a fixed disk length. */
export class DragonChecksumSolver implements PuzzleSolver<string, string, DragonTraceFrame> {
  private readonly targetDiskLength: number;

  constructor(diskLength: number) {
    validateDiskLength(diskLength);
    this.targetDiskLength = diskLength;
  }

  get diskLength(): number {
    return this.targetDiskLength;
  }

  parse(rawInput: string): string {
    return parseSeed(rawInput);
  }

  solve(seed: string): string {
    return computeDragonChecksum(seed, this.targetDiskLength);
  }

  trace(seed: string, options?: TraceOptions): readonly DragonTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const validSeed = parseSeed(seed);
    const { oddLen } = factorDiskLength(this.targetDiskLength);
    return executeChecksumSweep(validSeed, this.targetDiskLength, sampleTraceIndices(oddLen, limit)).frames;
  }
}
