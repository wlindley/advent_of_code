import { StarField, type StarPoint } from './types';

const STAR_LINE_PATTERN =
  /^position=<\s*(-?\d+),\s*(-?\d+)>\s+velocity=<\s*(-?\d+),\s*(-?\d+)>$/;

/** Parses AoC 2018 Day 10 star position/velocity lines into an immutable StarField. */
export function parseStarField(raw: string): StarField {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new RangeError('Star input must contain at least one position/velocity line');
  }
  const stars: StarPoint[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    const match = STAR_LINE_PATTERN.exec(line);
    if (match === null) {
      throw new SyntaxError(`Malformed star line ${i + 1}: ${JSON.stringify(line)}`);
    }
    stars.push({
      x: Number(match[1]),
      y: Number(match[2]),
      vx: Number(match[3]),
      vy: Number(match[4]),
    });
  }
  return new StarField(stars);
}
