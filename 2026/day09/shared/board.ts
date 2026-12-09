import { isPipeChar, tilePrintTime, type TileChar } from './types';

/** Immutable rectangular PCB mainboard grid preserving raw tiles. */
export class MainboardGrid {
  readonly height: number;
  readonly width: number;
  readonly cells: readonly TileChar[];

  constructor(height: number, width: number, cells: readonly TileChar[]) {
    this.height = height;
    this.width = width;
    this.cells = cells;
    Object.freeze(this);
  }

  get cellCount(): number {
    return this.cells.length;
  }

  get obstructionCount(): number {
    let count = 0;
    for (const ch of this.cells) if (ch === '#') count += 1;
    return count;
  }

  get initialKnownCount(): number {
    let count = 0;
    for (const ch of this.cells) if (isPipeChar(ch)) count += 1;
    return count;
  }

  at(row: number, col: number): TileChar {
    return this.cells[row * this.width + col]!;
  }

  toRows(): readonly string[] {
    const rows: string[] = [];
    for (let r = 0; r < this.height; r += 1) {
      rows.push(this.cells.slice(r * this.width, (r + 1) * this.width).join(''));
    }
    return Object.freeze(rows);
  }
}

function parseTile(ch: string, row: number, col: number): TileChar {
  if (ch === '#' || ch === '.' || isPipeChar(ch)) return ch;
  throw new Error(`Invalid tile character '${ch}' at (${row},${col})`);
}

/** Parses an ASCII mainboard grid into an immutable MainboardGrid. */
export function parseMainboard(rawInput: string): MainboardGrid {
  const lines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) throw new Error('Mainboard input cannot be empty');

  const width = lines[0]!.length;
  const cells: TileChar[] = [];
  for (let r = 0; r < lines.length; r += 1) {
    const line = lines[r]!;
    if (line.length !== width) {
      throw new Error(`Non-rectangular mainboard at row ${r}: expected ${width}, got ${line.length}`);
    }
    for (let c = 0; c < width; c += 1) cells.push(parseTile(line[c]!, r, c));
  }
  return new MainboardGrid(lines.length, width, Object.freeze(cells));
}

/** Sums print time across every known trace tile in a mainboard tile buffer. */
export function computeBoardPrintTime(
  tiles: readonly TileChar[],
  width: number,
  height: number,
): bigint {
  let total = 0n;
  for (let r = 0; r < height; r += 1) {
    for (let c = 0; c < width; c += 1) {
      const ch = tiles[r * width + c]!;
      if (isPipeChar(ch)) total += tilePrintTime(ch, r, c);
    }
  }
  return total;
}
