import { CaveSpec } from './types';

function parseIntToken(token: string, label: string): number {
  const trimmed = token.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    throw new SyntaxError(`Invalid integer for ${label}: ${trimmed}`);
  }
  return Number.parseInt(trimmed, 10);
}

/** Parses `depth: <D>` and `target: <X>,<Y>` puzzle input into an immutable `CaveSpec`. */
export function parseCaveSpec(raw: string): CaveSpec {
  const lines = raw
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length !== 2) {
    throw new SyntaxError(`Expected 2 non-empty lines, got ${lines.length}`);
  }
  const depthMatch = /^depth:\s*(.+)$/.exec(lines[0]!);
  if (depthMatch === null) {
    throw new SyntaxError(`Malformed depth line: ${lines[0]}`);
  }
  const targetMatch = /^target:\s*([^,]+),(.+)$/.exec(lines[1]!);
  if (targetMatch === null) {
    throw new SyntaxError(`Malformed target line: ${lines[1]}`);
  }
  const depth = parseIntToken(depthMatch[1]!, 'depth');
  const targetX = parseIntToken(targetMatch[1]!, 'targetX');
  const targetY = parseIntToken(targetMatch[2]!, 'targetY');
  return new CaveSpec(depth, targetX, targetY);
}
