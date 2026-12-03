import {
  DisjointSet, popcount32, sampleTraceIndices, validateMaxSteps,
  type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { knotHashBytes } from '../../shared/knotHash';
import { parseDiskKey } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, DISK_GRID_SIZE, type DiskAnalysis,
  type DiskKey, type DiskMetricMode, type DiskTraceFrame,
} from './types';

const HASH_BYTE_COUNT = 16;

/** Unpacks a 16-byte Knot Hash high-bit-first into `target` at `rowOffset` and returns used bit count. */
export function unpackRowBytesToBits(
  hashBytes: ArrayLike<number>, target: Uint8Array, rowOffset: number,
): number {
  if (hashBytes.length !== HASH_BYTE_COUNT) {
    throw new RangeError(`Expected ${HASH_BYTE_COUNT} hash bytes, got ${hashBytes.length}`);
  }
  let used = 0;
  for (let byteIdx = 0; byteIdx < HASH_BYTE_COUNT; byteIdx += 1) {
    const byte = hashBytes[byteIdx]! & 0xff;
    const base = rowOffset + byteIdx * 8;
    for (let bit = 0; bit < 8; bit += 1) target[base + bit] = (byte >>> (7 - bit)) & 1;
    used += popcount32(byte);
  }
  return used;
}

/** Computes the 128x128 disk bitmap and per-row used square counts for a puzzle key. */
export function buildDiskBits(key: string): {
  readonly bits: Uint8Array;
  readonly rowUsedCounts: Int32Array;
  readonly usedCount: number;
} {
  const bits = new Uint8Array(DISK_GRID_SIZE * DISK_GRID_SIZE);
  const rowUsedCounts = new Int32Array(DISK_GRID_SIZE);
  let usedCount = 0;
  for (let row = 0; row < DISK_GRID_SIZE; row += 1) {
    const rowUsed = unpackRowBytesToBits(knotHashBytes(`${key}-${row}`), bits, row * DISK_GRID_SIZE);
    rowUsedCounts[row] = rowUsed;
    usedCount += rowUsed;
  }
  return Object.freeze({ bits, rowUsedCounts, usedCount });
}

function mergeGridNeighbors(bits: Uint8Array, size: number): DisjointSet {
  const dsu = new DisjointSet(size * size);
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const idx = r * size + c;
      if (bits[idx] !== 1) continue;
      if (r > 0 && bits[idx - size] === 1) dsu.union(idx, idx - size);
      if (c > 0 && bits[idx - 1] === 1) dsu.union(idx, idx - 1);
    }
  }
  return dsu;
}

/** Labels 4-connected regions of used squares (`0..regionCount-1`, `-1` for free cells). */
export function labelConnectedRegions(
  bits: Uint8Array, size: number,
): { readonly regionIds: Int32Array; readonly regionCount: number } {
  const dsu = mergeGridNeighbors(bits, size);
  const total = size * size;
  const regionIds = new Int32Array(total).fill(-1);
  const rootToRegion = new Int32Array(total).fill(-1);
  let regionCount = 0;
  for (let i = 0; i < total; i += 1) {
    if (bits[i] !== 1) continue;
    const root = dsu.find(i);
    let id = rootToRegion[root]!;
    if (id === -1) {
      id = regionCount;
      rootToRegion[root] = id;
      regionCount += 1;
    }
    regionIds[i] = id;
  }
  return Object.freeze({ regionIds, regionCount });
}

/** Computes the complete 128x128 disk occupancy bitmap and connected-region decomposition. */
export function analyzeDisk(key: string): DiskAnalysis {
  const { bits, rowUsedCounts, usedCount } = buildDiskBits(key);
  const { regionIds, regionCount } = labelConnectedRegions(bits, DISK_GRID_SIZE);
  return Object.freeze({
    key, size: DISK_GRID_SIZE, bits, rowUsedCounts, usedCount, regionIds, regionCount,
  });
}

/** Strategy interface selecting either Part 1 used square count or Part 2 region count. */
export interface DiskMetricPolicy {
  readonly mode: DiskMetricMode;
  evaluate(analysis: DiskAnalysis): number;
  formatSummary(
    rowsRevealed: number, usedSoFar: number, regionsRevealed: number, analysis: DiskAnalysis,
  ): string;
}

export const USED_SQUARES_POLICY: DiskMetricPolicy = Object.freeze<DiskMetricPolicy>({
  mode: 'used-squares',
  evaluate: (analysis) => analysis.usedCount,
  formatSummary: (rowsRevealed, usedSoFar, _regionsRevealed, analysis) =>
    `Rows ${rowsRevealed}/${analysis.size} · Used squares: ${usedSoFar} / ${analysis.usedCount}`,
});

export const REGION_COUNT_POLICY: DiskMetricPolicy = Object.freeze<DiskMetricPolicy>({
  mode: 'region-count',
  evaluate: (analysis) => analysis.regionCount,
  formatSummary: (rowsRevealed, _usedSoFar, regionsRevealed, analysis) =>
    `Rows ${rowsRevealed}/${analysis.size} · Regions: ${regionsRevealed} (final ${analysis.regionCount})`,
});

function buildRowPrefixSum(rowUsedCounts: Int32Array): Int32Array {
  const prefix = new Int32Array(rowUsedCounts.length + 1);
  for (let r = 0; r < rowUsedCounts.length; r += 1) prefix[r + 1] = prefix[r]! + rowUsedCounts[r]!;
  return prefix;
}

function buildPrefixFrame(
  analysis: DiskAnalysis, policy: DiskMetricPolicy, rowPrefixUsed: Int32Array,
  rowsRevealed: number, step: number, totalSteps: number,
): DiskTraceFrame {
  const size = analysis.size;
  const prefixBits = new Uint8Array(size * size);
  prefixBits.set(analysis.bits.subarray(0, rowsRevealed * size));
  const { regionIds, regionCount } = labelConnectedRegions(prefixBits, size);
  const usedSoFar = rowPrefixUsed[rowsRevealed]!;
  return Object.freeze({
    step, totalSteps, mode: policy.mode, rowsRevealed, usedSoFar,
    regionsRevealed: regionCount, bits: prefixBits, regionIds,
    summary: policy.formatSummary(rowsRevealed, usedSoFar, regionCount, analysis),
  });
}

/** Shared parameterized solver for AoC 2017 Day 14 Parts 1 and 2. */
export class DiskDefragSolver implements PuzzleSolver<DiskKey, number, DiskTraceFrame> {
  private readonly policy: DiskMetricPolicy;

  constructor(policy: DiskMetricPolicy) { this.policy = policy; }
  get mode(): DiskMetricMode { return this.policy.mode; }
  parse(raw: string): DiskKey { return parseDiskKey(raw); }
  solve(input: DiskKey): number { return this.policy.evaluate(analyzeDisk(input.key)); }

  trace(input: DiskKey, options?: TraceOptions): readonly DiskTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const analysis = analyzeDisk(input.key);
    const rowPrefixUsed = buildRowPrefixSum(analysis.rowUsedCounts);
    const rowIndices = sampleTraceIndices(analysis.size, maxSteps);
    return Object.freeze(
      rowIndices.map((rowIdx, idx) =>
        buildPrefixFrame(analysis, this.policy, rowPrefixUsed, rowIdx + 1, idx + 1, rowIndices.length),
      ),
    );
  }
}
