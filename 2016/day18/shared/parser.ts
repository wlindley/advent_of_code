import type { TrapFloorInput } from './types';

const LINE_BREAK_PATTERN = /\r?\n/;
const TILE_ROW_PATTERN = /^[.^]+$/;

/** Parses and validates a single initial trap-floor row of `.` (safe) and `^` (trap) tiles. */
export function parseTrapFloor(raw: string): TrapFloorInput {
  const initialRow = raw.trim();
  if (initialRow.length === 0) {
    throw new Error('Trap floor input must be non-empty');
  }
  if (LINE_BREAK_PATTERN.test(initialRow)) {
    throw new Error('Trap floor input must be a single line');
  }
  if (!TILE_ROW_PATTERN.test(initialRow)) {
    throw new Error("Trap floor input must contain only '.' and '^' tiles");
  }
  return Object.freeze({ initialRow, width: initialRow.length });
}
