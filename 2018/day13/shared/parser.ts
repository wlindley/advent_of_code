import { TrackMap, type CartSnapshot, type Direction } from './types';

const CART_DIRECTIONS: Readonly<Record<string, { readonly dir: Direction; readonly rail: string }>> = {
  '^': { dir: 0, rail: '|' },
  '>': { dir: 1, rail: '-' },
  v: { dir: 2, rail: '|' },
  '<': { dir: 3, rail: '-' },
};

const VALID_RAILS = new Set([' ', '-', '|', '/', '\\', '+']);

function stripTrailingEmptyLines(raw: string): string[] {
  const lines = raw.split(/\r?\n/);
  while (lines.length > 0 && lines[lines.length - 1]!.length === 0) {
    lines.pop();
  }
  if (lines.length === 0) {
    throw new SyntaxError('Track input must contain at least one non-empty line');
  }
  return lines;
}

function parseTrackRow(
  line: string,
  y: number,
  width: number,
  carts: CartSnapshot[],
): string {
  const chars: string[] = [];
  for (let x = 0; x < width; x += 1) {
    const ch = x < line.length ? line[x]! : ' ';
    const cartSpec = CART_DIRECTIONS[ch];
    if (cartSpec !== undefined) {
      carts.push(
        Object.freeze({
          id: carts.length,
          x,
          y,
          dir: cartSpec.dir,
          nextTurn: 0,
          alive: true,
        }),
      );
      chars.push(cartSpec.rail);
    } else if (VALID_RAILS.has(ch)) {
      chars.push(ch);
    } else {
      throw new SyntaxError(`Unsupported track character "${ch}" at (${x}, ${y})`);
    }
  }
  return chars.join('');
}

/** Parses raw AoC Day 13 track input while preserving leading spaces and padding ragged rows. */
export function parseTrackMap(raw: string): TrackMap {
  const lines = stripTrailingEmptyLines(raw);
  const width = Math.max(...lines.map((line) => line.length));
  const carts: CartSnapshot[] = [];
  const rows = lines.map((line, y) => parseTrackRow(line, y, width, carts));
  if (carts.length < 2) {
    throw new RangeError(`Track must contain at least 2 carts, found ${carts.length}`);
  }
  return new TrackMap(width, rows, carts);
}
