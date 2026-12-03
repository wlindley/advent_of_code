import { ForestGrid, type ForestPoint } from './types';

function parseRow(
  row: string,
  y: number,
  width: number,
  cells: Uint8Array,
  trees: ForestPoint[],
): readonly number[] {
  if (row.length !== width) {
    throw new SyntaxError(
      `Ragged forest row at line ${y + 1}: expected width ${width}, got ${row.length}`,
    );
  }
  const rowXs: number[] = [];
  const rowOffset = y * width;
  for (let x = 0; x < width; x += 1) {
    const ch = row[x]!;
    if (ch === '#') {
      cells[rowOffset + x] = 1;
      trees.push({ x, y });
      rowXs.push(x);
    } else if (ch !== '.') {
      throw new SyntaxError(`Invalid forest character '${ch}' at (${x}, ${y})`);
    }
  }
  return rowXs;
}

/**
 * Parses a rectangular `#`/`.` forest map after trimming leading/trailing blank lines.
 * Rejects empty input, ragged rows, and unrecognized characters with `SyntaxError`.
 */
export function parseForestGrid(raw: string): ForestGrid {
  const lines = raw
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new SyntaxError('Forest grid input must not be empty');
  }
  const width = lines[0]!.length;
  const height = lines.length;
  const cells = new Uint8Array(width * height);
  const trees: ForestPoint[] = [];
  const rowTreeXs: (readonly number[])[] = [];
  for (let y = 0; y < height; y += 1) {
    rowTreeXs.push(parseRow(lines[y]!, y, width, cells, trees));
  }
  return new ForestGrid(width, height, cells, trees, rowTreeXs);
}
