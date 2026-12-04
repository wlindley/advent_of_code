import type { DuctMap, PoiNode } from './types';

interface RawPoi {
  readonly digit: string;
  readonly row: number;
  readonly col: number;
}

function trimGridLines(raw: string): readonly string[] {
  const lines = raw.split(/\r?\n/);
  let start = 0;
  while (start < lines.length && lines[start]!.trim().length === 0) start += 1;
  let end = lines.length;
  while (end > start && lines[end - 1]!.trim().length === 0) end -= 1;
  const trimmed = lines.slice(start, end);
  if (trimmed.length === 0) {
    throw new Error('Duct map input cannot be empty');
  }
  return trimmed;
}

function parseRow(
  line: string,
  row: number,
  cols: number,
  walls: boolean[],
  rawPois: RawPoi[],
  seenDigits: Set<string>,
): void {
  if (line.length !== cols) {
    throw new Error(`Duct map row ${row} has length ${line.length}, expected rectangular width ${cols}`);
  }
  for (let col = 0; col < cols; col += 1) {
    const ch = line[col]!;
    if (ch === '#') {
      walls.push(true);
    } else if (ch === '.') {
      walls.push(false);
    } else if (ch >= '0' && ch <= '9') {
      if (seenDigits.has(ch)) {
        throw new Error(`Duplicate point of interest digit '${ch}' at (${row}, ${col})`);
      }
      seenDigits.add(ch);
      walls.push(false);
      rawPois.push({ digit: ch, row, col });
    } else {
      throw new Error(`Invalid character '${ch}' at (${row}, ${col})`);
    }
  }
}

function finalizePois(rawPois: readonly RawPoi[]): readonly PoiNode[] {
  const sorted = rawPois.slice().sort((a, b) => Number(a.digit) - Number(b.digit));
  if (sorted.length === 0 || sorted[0]!.digit !== '0') {
    throw new Error("Duct map must contain starting point '0'");
  }
  return Object.freeze(
    sorted.map((poi, id) =>
      Object.freeze({ id, digit: poi.digit, row: poi.row, col: poi.col }),
    ),
  );
}

/** Parses an ASCII air duct blueprint into an immutable rectangular `DuctMap`. */
export function parseDuctMap(raw: string): DuctMap {
  const lines = trimGridLines(raw);
  const rows = lines.length;
  const cols = lines[0]!.length;
  const walls: boolean[] = [];
  const rawPois: RawPoi[] = [];
  const seenDigits = new Set<string>();

  for (let row = 0; row < rows; row += 1) {
    parseRow(lines[row]!, row, cols, walls, rawPois, seenDigits);
  }

  return Object.freeze({
    rows,
    cols,
    walls: Object.freeze(walls),
    pois: finalizePois(rawPois),
  });
}
