import type { GridCoordinate } from './types';

const COORDINATE_PATTERN = /row\s+(\d+)\s*,\s*column\s+(\d+)/i;

/** Validates that `value` is a positive safe integer, throwing `RangeError` otherwise. */
export function assertPositiveSafeInt(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive safe integer, got ${value}`);
  }
}

/** Parses `row <r>, column <c>` coordinates from AoC 2015 Day 25 manual input. */
export function parseGridCoordinate(raw: string): GridCoordinate {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Input must not be empty');
  }
  const match = COORDINATE_PATTERN.exec(trimmed);
  if (match === null) {
    throw new Error('Expected "row <r>, column <c>" coordinate in input');
  }
  const row = Number(match[1]!);
  const col = Number(match[2]!);
  assertPositiveSafeInt(row, 'Row');
  assertPositiveSafeInt(col, 'Column');
  return Object.freeze({ row, col });
}
