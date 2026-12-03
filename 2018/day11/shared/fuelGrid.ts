import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  FuelGrid,
  FuelSquare,
  type ChargeMode,
  type ChargeTraceFrame,
} from './types';

/** Computes the 1-indexed Chronal Charge fuel cell power level in [-5, 4]. */
export function computeFuelCellPower(
  x: number,
  y: number,
  serialNumber: number,
): number {
  const rackId = x + 10;
  const raw = (rackId * y + serialNumber) * rackId;
  const hundreds = Math.floor(raw / 100) % 10;
  return hundreds - 5;
}

/** Builds a FuelGrid with precomputed cell powers and 2D summed-area table. */
export function buildFuelGrid(serialNumber: number, gridSize: number): FuelGrid {
  if (!Number.isInteger(serialNumber) || serialNumber < 0) {
    throw new RangeError(`serialNumber must be a non-negative integer, got ${serialNumber}`);
  }
  if (!Number.isInteger(gridSize) || gridSize < 1) {
    throw new RangeError(`gridSize must be a positive integer, got ${gridSize}`);
  }
  const powers = new Int8Array(gridSize * gridSize);
  const stride = gridSize + 1;
  const sat = new Int32Array(stride * stride);
  for (let y = 1; y <= gridSize; y += 1) {
    let rowSum = 0;
    const rowOffset = (y - 1) * gridSize;
    const satRow = y * stride;
    const prevSatRow = (y - 1) * stride;
    for (let x = 1; x <= gridSize; x += 1) {
      const power = computeFuelCellPower(x, y, serialNumber);
      powers[rowOffset + x - 1] = power;
      rowSum += power;
      sat[satRow + x] = sat[prevSatRow + x]! + rowSum;
    }
  }
  return new FuelGrid(serialNumber, gridSize, powers, sat);
}

/** Finds the highest-power square of fixed side length `squareSize`. */
export function findBestSquareForSize(grid: FuelGrid, squareSize: number): FuelSquare {
  return grid.bestSquareForSize(squareSize);
}

/** Computes the optimal square for every side length 1..grid.size in O(N^3) time. */
export function computeBestSquaresBySize(grid: FuelGrid): readonly FuelSquare[] {
  const results: FuelSquare[] = [];
  for (let size = 1; size <= grid.size; size += 1) {
    results.push(grid.bestSquareForSize(size));
  }
  return Object.freeze(results);
}

/** Finds the global highest-power square across all valid sizes 1..grid.size. */
export function findBestSquareAnySize(grid: FuelGrid): FuelSquare {
  const bySize = computeBestSquaresBySize(grid);
  let best = bySize[0]!;
  for (let i = 1; i < bySize.length; i += 1) {
    const candidate = bySize[i]!;
    if (candidate.totalPower > best.totalPower) {
      best = candidate;
    }
  }
  return best;
}

function buildFixed3x3Trace(grid: FuelGrid, maxSteps: number): readonly ChargeTraceFrame[] {
  if (grid.size < 3) {
    throw new RangeError(`Grid size must be at least 3 for 3x3 trace, got ${grid.size}`);
  }
  const totalRows = grid.size - 2;
  const rowBests: FuelSquare[] = [];
  const bestPrefix: FuelSquare[] = [];
  let runningBest = grid.bestSquareOnRow(1, 3);
  rowBests.push(runningBest);
  bestPrefix.push(runningBest);
  for (let y = 2; y <= totalRows; y += 1) {
    const cand = grid.bestSquareOnRow(y, 3);
    if (cand.totalPower > runningBest.totalPower) runningBest = cand;
    rowBests.push(cand);
    bestPrefix.push(runningBest);
  }
  const indices = sampleTraceIndices(totalRows, maxSteps);
  return Object.freeze(
    indices.map((idx, stepIndex) =>
      Object.freeze({
        mode: 'fixed-3x3',
        stepIndex,
        totalSteps: indices.length,
        progressLabel: `Row ${idx + 1} / ${totalRows}`,
        candidateSquare: rowBests[idx]!,
        bestSoFar: bestPrefix[idx]!,
        scannedCount: idx + 1,
        totalCount: totalRows,
        peakPowerBySize: Object.freeze([]),
      }),
    ),
  );
}

function buildAnySizeTrace(grid: FuelGrid, maxSteps: number): readonly ChargeTraceFrame[] {
  const bySize = computeBestSquaresBySize(grid);
  const peakPowers = bySize.map((sq) => sq.totalPower);
  const bestPrefix: FuelSquare[] = [];
  let runningBest = bySize[0]!;
  for (const sq of bySize) {
    if (sq.totalPower > runningBest.totalPower) runningBest = sq;
    bestPrefix.push(runningBest);
  }
  const indices = sampleTraceIndices(bySize.length, maxSteps);
  return Object.freeze(
    indices.map((idx, stepIndex) =>
      Object.freeze({
        mode: 'any-size',
        stepIndex,
        totalSteps: indices.length,
        progressLabel: `Size ${idx + 1} × ${idx + 1}`,
        candidateSquare: bySize[idx]!,
        bestSoFar: bestPrefix[idx]!,
        scannedCount: idx + 1,
        totalCount: bySize.length,
        peakPowerBySize: Object.freeze(peakPowers.slice(0, idx + 1)),
      }),
    ),
  );
}

/** Generates a bounded search trace for either Part 1 (3x3) or Part 2 (any-size). */
export function traceChargeSearch(
  grid: FuelGrid,
  mode: ChargeMode,
  maxSteps: number,
): readonly ChargeTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  return mode === 'fixed-3x3'
    ? buildFixed3x3Trace(grid, limit)
    : buildAnySizeTrace(grid, limit);
}
