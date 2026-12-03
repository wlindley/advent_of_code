import { CoordinateField, type CoordPoint } from './types';

const COORD_LINE_RE = /^(-?\d+)\s*,\s*(-?\d+)$/;

/** Parses `x, y` integer coordinate lines into an immutable CoordinateField. */
export function parseCoordinateField(raw: string): CoordinateField {
  const lines = raw.split(/\r?\n/);
  const points: CoordPoint[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    const match = COORD_LINE_RE.exec(trimmed);
    if (match === null) {
      throw new SyntaxError(`Invalid coordinate line: "${trimmed}"`);
    }
    points.push({
      id: points.length,
      x: Number.parseInt(match[1]!, 10),
      y: Number.parseInt(match[2]!, 10),
    });
  }
  return new CoordinateField(points);
}
