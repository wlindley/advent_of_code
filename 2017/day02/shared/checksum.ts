import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseSpreadsheet } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, type ChecksumMode, type ChecksumResult, type ChecksumTraceFrame, type RowEvaluation,
} from './types';

export interface RowChecksumPolicy {
  readonly mode: ChecksumMode;
  readonly label: string;
  evaluateRow(row: readonly number[], rowIndex: number): RowEvaluation;
}

function assertNonEmptyRow(row: readonly number[], rowIndex: number): void {
  if (row.length === 0) throw new RangeError(`Row ${rowIndex + 1} must not be empty`);
}

function evaluateMinMaxRow(row: readonly number[], rowIndex: number): RowEvaluation {
  assertNonEmptyRow(row, rowIndex);
  let minVal = row[0]!, maxVal = row[0]!, minCol = 0, maxCol = 0;
  for (let col = 1; col < row.length; col += 1) {
    const val = row[col]!;
    if (val < minVal) { minVal = val; minCol = col; }
    if (val > maxVal) { maxVal = val; maxCol = col; }
  }
  const value = maxVal - minVal;
  return Object.freeze({
    rowIndex,
    value,
    primaryCol: maxCol,
    secondaryCol: minCol,
    primaryValue: maxVal,
    secondaryValue: minVal,
    expression: `${maxVal} - ${minVal} = ${value}`,
  });
}

function assertPositivePairRow(row: readonly number[], rowIndex: number): void {
  if (row.length < 2) throw new RangeError(`Row ${rowIndex + 1} requires at least 2 entries, got ${row.length}`);
  for (const val of row) {
    if (val <= 0) throw new RangeError(`Row ${rowIndex + 1} requires positive integers, got ${val}`);
  }
}

function evaluateEvenDivisorRow(row: readonly number[], rowIndex: number): RowEvaluation {
  assertPositivePairRow(row, rowIndex);
  for (let i = 0; i < row.length; i += 1) {
    const dividend = row[i]!;
    for (let j = 0; j < row.length; j += 1) {
      if (i === j) continue;
      const divisor = row[j]!;
      if (dividend % divisor === 0) {
        const quotient = dividend / divisor;
        return Object.freeze({
          rowIndex, value: quotient, primaryCol: i, secondaryCol: j,
          primaryValue: dividend, secondaryValue: divisor, expression: `${dividend} / ${divisor} = ${quotient}`,
        });
      }
    }
  }
  throw new Error(`No evenly divisible pair found in row ${rowIndex + 1}`);
}

export const MIN_MAX_DIFF_POLICY: RowChecksumPolicy = Object.freeze({
  mode: 'min-max-diff',
  label: 'Min-Max Difference',
  evaluateRow: evaluateMinMaxRow,
});

export const EVEN_DIVISOR_POLICY: RowChecksumPolicy = Object.freeze({
  mode: 'even-divisor',
  label: 'Evenly Divisible Pair',
  evaluateRow: evaluateEvenDivisorRow,
});

/** Evaluates every row of a spreadsheet under the given checksum policy. */
export function evaluateSpreadsheet(grid: readonly (readonly number[])[], policy: RowChecksumPolicy): ChecksumResult {
  if (grid.length === 0) throw new Error('Spreadsheet must contain at least one row');
  const rows: RowEvaluation[] = [];
  let total = 0;
  for (let i = 0; i < grid.length; i += 1) {
    const evaluated = policy.evaluateRow(grid[i]!, i);
    rows.push(evaluated);
    total += evaluated.value;
  }
  return Object.freeze({ total, rows: Object.freeze(rows) });
}

function buildTraceFrame(
  step: number,
  totalSteps: number,
  mode: ChecksumMode,
  grid: readonly (readonly number[])[],
  rows: readonly RowEvaluation[],
  runningTotal: number,
): ChecksumTraceFrame {
  const completedRows = Object.freeze(rows.slice(0, step));
  const activeRow = step === 0 ? null : rows[step - 1]!;
  const summary =
    activeRow === null
      ? `Initial spreadsheet (0/${totalSteps} rows scanned)`
      : `Row ${step}/${totalSteps}: ${activeRow.expression} (total ${runningTotal})`;
  return Object.freeze({ step, totalSteps, mode, grid, completedRows, activeRow, runningTotal, summary });
}

/** Builds a bounded trace of spreadsheet row scans sampled across steps `0..R`. */
export function traceSpreadsheet(
  grid: readonly (readonly number[])[],
  policy: RowChecksumPolicy,
  maxSteps: number,
): readonly ChecksumTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const result = evaluateSpreadsheet(grid, policy);
  const totalSteps = result.rows.length;
  const sampled = sampleTraceIndices(totalSteps + 1, limit);
  const prefixTotals: number[] = [0];
  for (const row of result.rows) prefixTotals.push(prefixTotals[prefixTotals.length - 1]! + row.value);
  const frames: ChecksumTraceFrame[] = [];
  for (const step of sampled) {
    frames.push(buildTraceFrame(step, totalSteps, policy.mode, grid, result.rows, prefixTotals[step]!));
  }
  return Object.freeze(frames);
}

/** Reusable Advent of Code 2017 Day 2 solver parameterized by row checksum policy. */
export class CorruptionChecksumSolver
  implements Required<PuzzleSolver<readonly (readonly number[])[], number, ChecksumTraceFrame>>
{
  private readonly policy: RowChecksumPolicy;

  constructor(policy: RowChecksumPolicy) {
    this.policy = policy;
  }

  get mode(): ChecksumMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly (readonly number[])[] { return parseSpreadsheet(raw); }
  solve(grid: readonly (readonly number[])[]): number { return evaluateSpreadsheet(grid, this.policy).total; }

  trace(grid: readonly (readonly number[])[], options?: TraceOptions): readonly ChecksumTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return traceSpreadsheet(grid, this.policy, maxSteps);
  }
}
