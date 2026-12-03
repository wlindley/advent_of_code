import type { HexDirection } from './types';

const VALID_DIRECTIONS: ReadonlySet<string> = new Set<HexDirection>([
  'n',
  'ne',
  'se',
  's',
  'sw',
  'nw',
]);

/** Parses a comma-separated hex-grid walk into an immutable list of axial step directions. */
export function parseHexPath(raw: string): readonly HexDirection[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Hex path input cannot be empty');
  }
  const tokens = trimmed.split(',');
  const directions: HexDirection[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]!.trim();
    if (!VALID_DIRECTIONS.has(token)) {
      throw new Error(`Invalid hex direction at step ${i}: "${token}"`);
    }
    directions.push(token as HexDirection);
  }
  return Object.freeze(directions);
}
