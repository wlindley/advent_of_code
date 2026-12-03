import type { InfectedOffset, VirusGridInput } from './types';

function trimOuterBlankLines(raw: string): string[] {
  const split = raw.replace(/\r\n?/g, '\n').split('\n');
  const trimmed: string[] = [];
  for (let i = 0; i < split.length; i += 1) {
    trimmed.push(split[i]!.trim());
  }
  let start = 0;
  while (start < trimmed.length && trimmed[start]!.length === 0) {
    start += 1;
  }
  let end = trimmed.length - 1;
  while (end >= start && trimmed[end]!.length === 0) {
    end -= 1;
  }
  return trimmed.slice(start, end + 1);
}

function collectRowOffsets(
  line: string,
  row: number,
  halfR: number,
  halfC: number,
  offsets: InfectedOffset[],
): void {
  for (let col = 0; col < line.length; col += 1) {
    const ch = line[col]!;
    if (ch === '#') {
      offsets.push(Object.freeze({ dr: row - halfR, dc: col - halfC }));
    } else if (ch !== '.') {
      throw new Error(`Invalid grid character "${ch}" at row ${row + 1}, col ${col + 1}`);
    }
  }
}

/** Parses an odd-sized rectangular '.'/'#' cluster grid into centered infected offsets. */
export function parseVirusGrid(raw: string): VirusGridInput {
  const lines = trimOuterBlankLines(raw);
  if (lines.length === 0) {
    throw new Error('Virus grid input must not be empty');
  }
  const rows = lines.length;
  const cols = lines[0]!.length;
  if (rows % 2 === 0 || cols % 2 === 0) {
    throw new Error(`Virus grid dimensions must be odd, got ${rows}x${cols}`);
  }
  const halfR = (rows - 1) / 2;
  const halfC = (cols - 1) / 2;
  const offsets: InfectedOffset[] = [];
  for (let row = 0; row < rows; row += 1) {
    const line = lines[row]!;
    if (line.length !== cols) {
      throw new Error(`Virus grid must be rectangular (expected width ${cols}, got ${line.length})`);
    }
    collectRowOffsets(line, row, halfR, halfC, offsets);
  }
  return Object.freeze({ rows, cols, infectedOffsets: Object.freeze(offsets) });
}
