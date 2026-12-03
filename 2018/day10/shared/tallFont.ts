import type { StarField } from './types';

export interface TallGlyphTemplate {
  readonly letter: string;
  readonly rows: readonly string[];
}

function glyph(letter: string, rows: readonly string[]): TallGlyphTemplate {
  return Object.freeze({ letter, rows: Object.freeze([...rows]) });
}

/** Canonical AoC 2018 Day 10 6x10 uppercase glyphs plus the official 8-tall HI example glyphs. */
export const TALL_GLYPH_TEMPLATES: readonly TallGlyphTemplate[] = Object.freeze([
  glyph('A', ['..##..', '.#..#.', '#....#', '#....#', '#....#', '######', '#....#', '#....#', '#....#', '#....#']),
  glyph('B', ['#####.', '#....#', '#....#', '#....#', '#####.', '#....#', '#....#', '#....#', '#....#', '#####.']),
  glyph('C', ['.####.', '#....#', '#.....', '#.....', '#.....', '#.....', '#.....', '#.....', '#....#', '.####.']),
  glyph('E', ['######', '#.....', '#.....', '#.....', '#####.', '#.....', '#.....', '#.....', '#.....', '######']),
  glyph('F', ['######', '#.....', '#.....', '#.....', '#####.', '#.....', '#.....', '#.....', '#.....', '#.....']),
  glyph('G', ['.####.', '#....#', '#.....', '#.....', '#.....', '#..###', '#....#', '#....#', '#...##', '.###.#']),
  glyph('H', ['#....#', '#....#', '#....#', '#....#', '######', '#....#', '#....#', '#....#', '#....#', '#....#']),
  glyph('J', ['...###', '....#.', '....#.', '....#.', '....#.', '....#.', '....#.', '#...#.', '#...#.', '.###..']),
  glyph('K', ['#....#', '#...#.', '#..#..', '#.#...', '##....', '##....', '#.#...', '#..#..', '#...#.', '#....#']),
  glyph('L', ['#.....', '#.....', '#.....', '#.....', '#.....', '#.....', '#.....', '#.....', '#.....', '######']),
  glyph('N', ['#....#', '##...#', '##...#', '#.#..#', '#.#..#', '#..#.#', '#..#.#', '#...##', '#...##', '#....#']),
  glyph('P', ['#####.', '#....#', '#....#', '#....#', '#####.', '#.....', '#.....', '#.....', '#.....', '#.....']),
  glyph('R', ['#####.', '#....#', '#....#', '#....#', '#####.', '#..#..', '#...#.', '#...#.', '#....#', '#....#']),
  glyph('X', ['#....#', '#....#', '.#..#.', '.#..#.', '..##..', '..##..', '.#..#.', '.#..#.', '#....#', '#....#']),
  glyph('Z', ['######', '.....#', '.....#', '....#.', '...#..', '..#...', '.#....', '#.....', '#.....', '######']),
  glyph('H', ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#', '#...#']),
  glyph('I', ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '.#.', '###']),
]);

const TALL_GLYPH_MAP: ReadonlyMap<string, string> = new Map(
  TALL_GLYPH_TEMPLATES.map((entry) => [entry.rows.join('\n'), entry.letter]),
);

function columnHasStar(rows: readonly string[], col: number): boolean {
  for (const row of rows) {
    if (row[col] === '#') return true;
  }
  return false;
}

function findColumnBands(rows: readonly string[]): readonly (readonly [number, number])[] {
  const width = rows[0]!.length;
  const bands: (readonly [number, number])[] = [];
  let bandStart = -1;
  for (let col = 0; col < width; col += 1) {
    const active = columnHasStar(rows, col);
    if (active && bandStart === -1) {
      bandStart = col;
    } else if (!active && bandStart !== -1) {
      bands.push([bandStart, col - 1]);
      bandStart = -1;
    }
  }
  if (bandStart !== -1) bands.push([bandStart, width - 1]);
  return bands;
}

function extractBandKey(rows: readonly string[], startCol: number, endCol: number): string {
  const sliced = rows.map((row) => row.slice(startCol, endCol + 1));
  let top = 0;
  while (!sliced[top]!.includes('#')) top += 1;
  let bottom = sliced.length - 1;
  while (!sliced[bottom]!.includes('#')) bottom -= 1;
  return sliced.slice(top, bottom + 1).join('\n');
}

/** Rasterizes star positions at `time` into `#`/`.` strings over `[minY..maxY] x [minX..maxX]`. */
export function renderAlignedGrid(field: StarField, time: number): readonly string[] {
  const bounds = field.boundsAt(time);
  const grid = Array.from({ length: bounds.height }, () =>
    new Array<string>(bounds.width).fill('.'),
  );
  for (const [x, y] of field.positionsAt(time)) {
    grid[y - bounds.minY]![x - bounds.minX] = '#';
  }
  return Object.freeze(grid.map((row) => row.join('')));
}

/** Splits a rasterized sky grid into vertical glyph bands and decodes the uppercase message. */
export function decodeSkyMessage(rows: readonly string[]): string {
  if (rows.length === 0 || rows[0]!.length === 0) {
    throw new RangeError('Sky grid cannot be empty');
  }
  const bands = findColumnBands(rows);
  if (bands.length === 0) {
    throw new RangeError('Sky grid contains no lit stars');
  }
  let message = '';
  for (const [startCol, endCol] of bands) {
    const key = extractBandKey(rows, startCol, endCol);
    const letter = TALL_GLYPH_MAP.get(key);
    if (letter === undefined) {
      throw new RangeError(`Unrecognized sky glyph:\n${key}`);
    }
    message += letter;
  }
  return message;
}
