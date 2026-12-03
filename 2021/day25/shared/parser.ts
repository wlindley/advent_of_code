import {
  CELL_EAST,
  CELL_EMPTY,
  CELL_SOUTH,
  SeafloorMap,
  type SeafloorCell,
} from './types';

export const EXAMPLE_SEAFLOOR_INPUT = [
  'v...>>.vv>',
  '.vv>>.vv..',
  '>>.>v>...v',
  '>>v>>.>.v.',
  'v>v.vv.v..',
  '>.>>..v...',
  '.vv..>.>v.',
  'v.v..>>v.v',
  '....v..v.>',
].join('\n');

export const EXAMPLE_PART1_ANSWER = '58';

const CELL_BY_CHAR = new Map<string, SeafloorCell>([
  ['.', CELL_EMPTY],
  ['>', CELL_EAST],
  ['v', CELL_SOUTH],
]);

/** Parses rectangular ASCII seafloor text into a validated `SeafloorMap`. */
export function parseSeafloorMap(raw: string): SeafloorMap {
  const normalized = raw.replace(/\r\n?/g, '\n').trim();
  if (normalized.length === 0) {
    throw new Error('Seafloor map input must not be empty');
  }
  const rows = normalized.split('\n');
  const width = rows[0]!.length;
  const height = rows.length;
  const cells = new Uint8Array(width * height);
  for (let r = 0; r < height; r += 1) {
    const line = rows[r]!;
    if (line.length === 0) {
      throw new Error(`Seafloor map must not contain blank lines (row ${r + 1})`);
    }
    if (line.length !== width) {
      throw new Error(`Seafloor row ${r + 1} width ${line.length} does not match expected ${width}`);
    }
    const rowOffset = r * width;
    for (let c = 0; c < width; c += 1) {
      const cell = CELL_BY_CHAR.get(line[c]!);
      if (cell === undefined) {
        throw new Error(`Invalid seafloor cell '${line[c]!}' at row ${r + 1}, col ${c + 1}`);
      }
      cells[rowOffset + c] = cell;
    }
  }
  return new SeafloorMap(width, height, cells);
}
