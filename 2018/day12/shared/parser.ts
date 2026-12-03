import { PotGeneration, TunnelConfig } from './types';

const HEADER_PATTERN = /^initial state:\s*([#.]+)$/;
const RULE_PATTERN = /^([#.]{5})\s*=>\s*([#.])$/;
const PLANT_CHAR_CODE = 35;

function encodeWindowMask(pattern: string): number {
  let index = 0;
  for (let i = 0; i < 5; i += 1) {
    index = (index << 1) | (pattern.charCodeAt(i) === PLANT_CHAR_CODE ? 1 : 0);
  }
  return index;
}

function parseRuleLines(lines: readonly string[]): number {
  let seenMask = 0;
  let ruleMask = 0;
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i]!;
    const match = RULE_PATTERN.exec(line);
    if (match === null) {
      throw new SyntaxError(`Invalid spread rule at line ${i + 1}: "${line}"`);
    }
    const bit = 1 << encodeWindowMask(match[1]!);
    const producesPlant = match[2] === '#';
    if ((seenMask & bit) !== 0 && ((ruleMask & bit) !== 0) !== producesPlant) {
      throw new SyntaxError(`Conflicting duplicate rule for pattern "${match[1]!}"`);
    }
    seenMask |= bit;
    if (producesPlant) {
      ruleMask |= bit;
    }
  }
  if ((ruleMask & 1) !== 0) {
    throw new RangeError('Rule "..... => #" causes unbounded spontaneous plant growth');
  }
  return ruleMask >>> 0;
}

/** Parses AoC 2018 Day 12 initial pot state and 5-pot spread rules into an immutable TunnelConfig. */
export function parseTunnelConfig(raw: string): TunnelConfig {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new SyntaxError('Input must contain an initial state line and at least one rule');
  }
  const headerMatch = HEADER_PATTERN.exec(lines[0]!);
  if (headerMatch === null) {
    throw new SyntaxError(`Invalid initial state header: "${lines[0]!}"`);
  }
  if (lines.length < 2) {
    throw new SyntaxError('Input must contain at least one spread rule');
  }
  const initial = PotGeneration.fromRaw(0n, 0n, headerMatch[1]!);
  const ruleMask = parseRuleLines(lines);
  return new TunnelConfig(initial, ruleMask);
}
