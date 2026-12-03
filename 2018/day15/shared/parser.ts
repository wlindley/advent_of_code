import { CaveMap, DEFAULT_ATTACK_POWER, INITIAL_UNIT_HP, UnitSnapshot } from './model';

function trimOuterBlankLines(raw: string): readonly string[] {
  const lines = raw.replace(/\r/g, '').split('\n');
  let start = 0;
  while (start < lines.length && lines[start]!.trim().length === 0) start += 1;
  let end = lines.length - 1;
  while (end >= start && lines[end]!.trim().length === 0) end -= 1;
  if (start > end) throw new SyntaxError('Cave map input is empty');
  return lines.slice(start, end + 1);
}

function parseRow(
  row: string,
  y: number,
  width: number,
  stride: number,
  walls: Uint8Array,
  units: UnitSnapshot[],
): void {
  if (row.length !== width) {
    throw new SyntaxError(`Ragged cave row ${y}: expected width ${width}, got ${row.length}`);
  }
  const rowOffset = (y + 1) * stride + 1;
  for (let x = 0; x < width; x += 1) {
    const ch = row[x]!;
    if (ch === '#') continue;
    if (ch === '.') {
      walls[rowOffset + x] = 0;
    } else if (ch === 'E' || ch === 'G') {
      walls[rowOffset + x] = 0;
      units.push(new UnitSnapshot(units.length, ch, x, y, INITIAL_UNIT_HP, DEFAULT_ATTACK_POWER));
    } else {
      throw new SyntaxError(`Unexpected cave character '${ch}' at (${x}, ${y})`);
    }
  }
}

/** Parses an AoC 2018 Day 15 cavern map into a 1-cell wall-padded `CaveMap`. */
export function parseCaveMap(raw: string): CaveMap {
  const rows = trimOuterBlankLines(raw);
  const height = rows.length;
  const width = rows[0]!.length;
  const stride = width + 2;
  const walls = new Uint8Array(stride * (height + 2)).fill(1);
  const units: UnitSnapshot[] = [];

  for (let y = 0; y < height; y += 1) {
    parseRow(rows[y]!, y, width, stride, walls, units);
  }

  if (units.length === 0) throw new SyntaxError('Cave map must contain at least one unit');
  return new CaveMap(width, height, stride, walls, units);
}
