import { MarbleGameSpec } from './types';

const MARBLE_SPEC_RE = /^(\d+)\s+players;\s+last marble is worth\s+(\d+)\s+points$/;

/** Parses an AoC 2018 Day 9 marble game specification into an immutable MarbleGameSpec. */
export function parseMarbleGameSpec(raw: string): MarbleGameSpec {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new RangeError('Marble game input cannot be empty');
  }
  const match = MARBLE_SPEC_RE.exec(trimmed);
  if (match === null) {
    throw new SyntaxError(`Invalid marble game specification: "${trimmed}"`);
  }
  return new MarbleGameSpec(Number(match[1]!), Number(match[2]!));
}
