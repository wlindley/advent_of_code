import { ACRE_LUMBER, ACRE_OPEN, ACRE_TREES, LumberArea, type AcreKind } from './types';

function charToAcre(ch: string, row: number, col: number): AcreKind {
  if (ch === '.') return ACRE_OPEN;
  if (ch === '|') return ACRE_TREES;
  if (ch === '#') return ACRE_LUMBER;
  throw new SyntaxError(`Invalid acre glyph '${ch}' at row ${row + 1}, col ${col + 1}`);
}

function trimOuterBlankLines(raw: string): string[] {
  const lines = raw.split(/\r?\n/);
  while (lines.length > 0 && lines[0]!.trim().length === 0) lines.shift();
  while (lines.length > 0 && lines[lines.length - 1]!.trim().length === 0) lines.pop();
  return lines;
}

/** Parses an ASCII lumber map (`.`, `|`, `#`) into an immutable `LumberArea`. */
export function parseLumberArea(raw: string): LumberArea {
  const lines = trimOuterBlankLines(raw);
  if (lines.length === 0) {
    throw new SyntaxError('Lumber area input cannot be empty');
  }
  const height = lines.length;
  const width = lines[0]!.length;
  const cells = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const line = lines[y]!;
    if (line.length !== width) {
      throw new SyntaxError(`Ragged row ${y + 1}: expected ${width} columns, got ${line.length}`);
    }
    const offset = y * width;
    for (let x = 0; x < width; x += 1) {
      cells[offset + x] = charToAcre(line[x]!, y, x);
    }
  }
  return new LumberArea(width, height, cells);
}
