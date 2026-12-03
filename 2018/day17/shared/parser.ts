import { ClayVein, GroundScan, SPRING_X } from './types';

const VEIN_LINE_RE = /^([xy])=(\d+),\s*([xy])=(\d+)\.\.(\d+)$/;

function parseNonNegativeInt(token: string, lineNumber: number): number {
  const value = Number(token);
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Unsafe coordinate "${token}" on line ${lineNumber}`);
  }
  return value;
}

/** Parses one clay vein line (`x=N, y=A..B` or `y=N, x=A..B`). */
export function parseClayVein(line: string, lineNumber: number): ClayVein {
  const match = VEIN_LINE_RE.exec(line.trim());
  if (match === null || match[1] === match[3]) {
    throw new SyntaxError(`Invalid clay vein on line ${lineNumber}: "${line}"`);
  }
  const axis = match[1] as 'x' | 'y';
  const fixed = parseNonNegativeInt(match[2]!, lineNumber);
  const start = parseNonNegativeInt(match[4]!, lineNumber);
  const end = parseNonNegativeInt(match[5]!, lineNumber);
  if (start > end) {
    throw new RangeError(`Reversed range ${start}..${end} on line ${lineNumber}`);
  }
  return new ClayVein(axis, fixed, start, end);
}

/** Parses raw puzzle input into a bounded `GroundScan`. */
export function parseGroundScan(raw: string): GroundScan {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new SyntaxError('Ground scan input is empty');
  }

  const veins = lines.map((line, index) => parseClayVein(line, index + 1));
  let minClayX = Infinity;
  let maxClayX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const vein of veins) {
    if (vein.axis === 'x') {
      minClayX = Math.min(minClayX, vein.fixed);
      maxClayX = Math.max(maxClayX, vein.fixed);
      minY = Math.min(minY, vein.start);
      maxY = Math.max(maxY, vein.end);
    } else {
      minClayX = Math.min(minClayX, vein.start);
      maxClayX = Math.max(maxClayX, vein.end);
      minY = Math.min(minY, vein.fixed);
      maxY = Math.max(maxY, vein.fixed);
    }
  }

  return new GroundScan(veins, Math.min(SPRING_X, minClayX) - 1, Math.max(SPRING_X, maxClayX) + 1, minY, maxY);
}
