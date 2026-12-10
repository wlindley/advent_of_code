import { DIR_DELTA, isCellChar, type CellChar, type Direction } from './types';

/** Immutable isolated region map containing crystals, paths, robots, and shelters. */
export class IceRegion {
  readonly index: number;
  readonly height: number;
  readonly width: number;
  readonly cells: readonly CellChar[];
  readonly robots: readonly number[];
  readonly shelters: readonly number[];

  constructor(
    index: number, height: number, width: number,
    cells: readonly CellChar[], robots: readonly number[], shelters: readonly number[],
  ) {
    this.index = index; this.height = height; this.width = width;
    this.cells = cells; this.robots = robots; this.shelters = shelters;
    Object.freeze(this);
  }

  get cellCount(): number { return this.cells.length; }
  at(row: number, col: number): CellChar { return this.cells[row * this.width + col]!; }
  rowOf(idx: number): number { return Math.floor(idx / this.width); }
  colOf(idx: number): number { return idx % this.width; }

  isWalkable(row: number, col: number): boolean {
    if (row < 0 || row >= this.height || col < 0 || col >= this.width) return false;
    return this.at(row, col) !== '#';
  }

  stepFrom(idx: number, dir: Direction): number {
    const [dr, dc] = DIR_DELTA[dir];
    const nr = this.rowOf(idx) + dr;
    const nc = this.colOf(idx) + dc;
    return this.isWalkable(nr, nc) ? nr * this.width + nc : idx;
  }
}

/** Collection of isolated robot-routing regions separated by blank lines. */
export class IceExpanse {
  readonly regions: readonly IceRegion[];

  constructor(regions: readonly IceRegion[]) {
    this.regions = regions;
    Object.freeze(this);
  }
}

function parseCell(ch: string, regionIdx: number, row: number, col: number): CellChar {
  if (isCellChar(ch)) return ch;
  throw new Error(`Invalid tile '${ch}' in region ${regionIdx} at (${row},${col})`);
}

function parseRegionBlock(block: string, regionIndex: number): IceRegion {
  const lines = block.trim().split(/\r?\n/).map((line) => line.trim());
  const height = lines.length;
  const width = lines[0]!.length;
  const cells: CellChar[] = [];
  const robots: number[] = [];
  const shelters: number[] = [];
  for (let r = 0; r < height; r += 1) {
    const line = lines[r]!;
    if (line.length !== width) {
      throw new Error(`Non-rectangular region ${regionIndex} at row ${r}: expected ${width}, got ${line.length}`);
    }
    for (let c = 0; c < width; c += 1) {
      const cell = parseCell(line[c]!, regionIndex, r, c);
      const idx = r * width + c;
      cells.push(cell);
      if (cell === '@') robots.push(idx);
      else if (cell === 'S') shelters.push(idx);
    }
  }
  if (robots.length === 0) throw new Error(`Region ${regionIndex} must contain at least one robot`);
  if (shelters.length < robots.length) {
    throw new Error(`Region ${regionIndex} has fewer shelters (${shelters.length}) than robots (${robots.length})`);
  }
  return new IceRegion(regionIndex, height, width, Object.freeze(cells), Object.freeze(robots), Object.freeze(shelters));
}

/** Parses blank-line-separated expanse regions into an immutable IceExpanse. */
export function parseIceExpanse(rawInput: string): IceExpanse {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) throw new Error('Expanse input cannot be empty');
  const blocks = trimmed.split(/\r?\n\s*\r?\n/);
  const regions = blocks.map((block, index) => parseRegionBlock(block, index));
  return new IceExpanse(Object.freeze(regions));
}
