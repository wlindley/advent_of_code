import type { Point4D } from './types';

const POINT_PATTERN = /^(-?\d+),(-?\d+),(-?\d+),(-?\d+)$/;

function parseSafeInt(token: string, label: string): number {
  const value = Number(token) + 0;
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Unsafe integer for ${label}: ${token}`);
  }
  return value;
}

function parsePointLine(line: string, index: number, lineNum: number): Point4D {
  const match = POINT_PATTERN.exec(line);
  if (match === null) {
    throw new Error(`Invalid 4D point at line ${lineNum}: "${line}"`);
  }
  return Object.freeze({
    index,
    x: parseSafeInt(match[1]!, 'x'),
    y: parseSafeInt(match[2]!, 'y'),
    z: parseSafeInt(match[3]!, 'z'),
    t: parseSafeInt(match[4]!, 't'),
  });
}

/** Parses non-empty newline-delimited `x,y,z,t` integer coordinates into frozen `Point4D` records. */
export function parsePoints(raw: string): readonly Point4D[] {
  const points: Point4D[] = [];
  const lines = raw.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    points.push(parsePointLine(trimmed, points.length, i + 1));
  }
  if (points.length === 0) {
    throw new Error('Input must contain at least one 4D point.');
  }
  return Object.freeze(points);
}
