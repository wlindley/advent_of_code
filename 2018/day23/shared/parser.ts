import type { Nanobot } from './types';

const BOT_PATTERN = /^pos=<(-?\d+),(-?\d+),(-?\d+)>,\s*r=(\d+)$/;

function parseSafeInt(token: string, label: string): number {
  // Adding 0 normalizes -0 to +0 without introducing a conditional branch.
  const value = Number(token) + 0;
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} must be a safe integer, got "${token}"`);
  }
  return value;
}

/** Parses AoC 2018 Day 23 nanobot coordinates and non-negative L1 radii. */
export function parseNanobots(raw: string): readonly Nanobot[] {
  const bots: Nanobot[] = [];
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    const match = BOT_PATTERN.exec(line);
    if (match === null) {
      throw new SyntaxError(`Invalid nanobot specification: "${line}"`);
    }
    bots.push(
      Object.freeze({
        index: bots.length,
        x: parseSafeInt(match[1]!, 'x'),
        y: parseSafeInt(match[2]!, 'y'),
        z: parseSafeInt(match[3]!, 'z'),
        r: parseSafeInt(match[4]!, 'r'),
      }),
    );
  }
  if (bots.length === 0) {
    throw new SyntaxError('Nanobot input must contain at least one nanobot');
  }
  return Object.freeze(bots);
}
