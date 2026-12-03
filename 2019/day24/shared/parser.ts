import { ErisGrid, GRID_SIZE } from './types';

function parseRowMask(line: string, row: number): number {
  if (line.length !== GRID_SIZE) {
    throw new Error(`Row ${row} must have ${GRID_SIZE} characters, got ${line.length}`);
  }
  let rowMask = 0;
  for (let col = 0; col < GRID_SIZE; col += 1) {
    const ch = line.charAt(col);
    if (ch === '#') {
      rowMask |= 1 << (row * GRID_SIZE + col);
    } else if (ch !== '.') {
      throw new Error(`Invalid Eris tile '${ch}' at (${row}, ${col})`);
    }
  }
  return rowMask;
}

/** Parses a 5x5 Eris bug grid from '#' and '.' lines into an immutable ErisGrid. */
export function parseErisGrid(raw: string): ErisGrid {
  const trimmed = raw.replace(/\r\n?/g, '\n').trim();
  if (trimmed.length === 0) {
    throw new Error('Eris grid input is empty');
  }
  const lines = trimmed.split('\n');
  if (lines.length !== GRID_SIZE) {
    throw new Error(`Expected ${GRID_SIZE} rows, got ${lines.length}`);
  }
  let mask = 0;
  for (let row = 0; row < GRID_SIZE; row += 1) {
    mask |= parseRowMask(lines[row]!, row);
  }
  return new ErisGrid(mask);
}
