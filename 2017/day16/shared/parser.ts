import { DEFAULT_DANCER_COUNT, type DanceMove } from './types';

function parseNonNegativeInt(raw: string, label: string): number {
  if (!/^\d+$/.test(raw)) {
    throw new Error(`${label} must be a non-negative integer, got "${raw}"`);
  }
  return Number.parseInt(raw, 10);
}

function parsePosition(raw: string): number {
  const pos = parseNonNegativeInt(raw, 'Exchange position');
  if (pos >= DEFAULT_DANCER_COUNT) {
    throw new RangeError(`Exchange position must be < ${DEFAULT_DANCER_COUNT}, got ${pos}`);
  }
  return pos;
}

function parsePartnerName(raw: string): number {
  if (raw.length !== 1) {
    throw new Error(`Partner name must be a single letter, got "${raw}"`);
  }
  const index = raw.charCodeAt(0) - 97;
  if (index < 0 || index >= DEFAULT_DANCER_COUNT) {
    throw new RangeError(`Partner name "${raw}" is outside dancer alphabet`);
  }
  return index;
}

function parsePair(body: string, kind: string): [string, string] {
  const parts = body.split('/');
  if (parts.length !== 2) {
    throw new Error(`Invalid ${kind} move payload: "${body}"`);
  }
  return [parts[0]!, parts[1]!];
}

function parseMoveToken(token: string): DanceMove {
  if (token.length === 0) {
    throw new Error('Empty dance move token');
  }
  const prefix = token[0]!;
  const body = token.slice(1);
  if (prefix === 's') {
    const size = parseNonNegativeInt(body, 'Spin size');
    if (size > DEFAULT_DANCER_COUNT) {
      throw new RangeError(`Spin size must be <= ${DEFAULT_DANCER_COUNT}, got ${size}`);
    }
    return Object.freeze({ kind: 'spin', size });
  }
  if (prefix === 'x') {
    const [a, b] = parsePair(body, 'exchange');
    return Object.freeze({ kind: 'exchange', posA: parsePosition(a), posB: parsePosition(b) });
  }
  if (prefix === 'p') {
    const [a, b] = parsePair(body, 'partner');
    return Object.freeze({ kind: 'partner', nameA: parsePartnerName(a), nameB: parsePartnerName(b) });
  }
  throw new Error(`Unknown dance move: "${token}"`);
}

/** Parses comma-separated AoC 2017 Day 16 dance moves into frozen records. */
export function parseDanceMoves(raw: string): readonly DanceMove[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Dance move input cannot be empty');
  }
  return Object.freeze(trimmed.split(',').map(parseMoveToken));
}
