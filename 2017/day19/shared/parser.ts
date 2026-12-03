import type { TubeDiagram } from './types';

const ALLOWED_ROW_RE = /^[ |\-+A-Z]*$/;

function trimBlankEdgeLines(lines: readonly string[]): readonly string[] {
  let first = 0;
  while (first < lines.length && lines[first]!.trim().length === 0) {
    first += 1;
  }
  if (first === lines.length) {
    throw new Error('Tube diagram input is empty');
  }
  let last = lines.length - 1;
  while (lines[last]!.trim().length === 0) {
    last -= 1;
  }
  return lines.slice(first, last + 1);
}

function findStartCol(topRow: string): number {
  let startCol = -1;
  for (let col = 0; col < topRow.length; col += 1) {
    if (topRow[col] !== '|') continue;
    if (startCol >= 0) {
      throw new Error('Row 0 must contain a unique entry pipe "|"');
    }
    startCol = col;
  }
  if (startCol < 0) {
    throw new Error('Row 0 must contain an entry pipe "|"');
  }
  return startCol;
}

/**
 * Parses a whitespace-sensitive ASCII routing diagram into a frozen `TubeDiagram`.
 * Strips only completely blank leading/trailing lines while preserving horizontal indentation.
 */
export function parseTubeDiagram(raw: string): TubeDiagram {
  const lines = trimBlankEdgeLines(raw.split(/\r?\n/));
  let cols = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (!ALLOWED_ROW_RE.test(lines[i]!)) {
      throw new Error(`Invalid character on row ${i}`);
    }
    if (lines[i]!.length > cols) cols = lines[i]!.length;
  }
  const grid = lines.map((line) => line.padEnd(cols, ' '));
  const startCol = findStartCol(grid[0]!);
  return Object.freeze({
    rows: grid.length,
    cols,
    grid: Object.freeze(grid),
    startCol,
  });
}
