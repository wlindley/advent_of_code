import type { Triple } from './types';

const DIGITS_ONLY = /^\d+$/;

function parseSideToken(token: string, lineIndex: number): number {
  if (!DIGITS_ONLY.test(token)) {
    throw new Error(`Invalid side length "${token}" on line ${lineIndex + 1}`);
  }
  const value = Number(token);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`Side length must be a positive safe integer on line ${lineIndex + 1}`);
  }
  return value;
}

function parseSingleRow(rawLine: string, lineIndex: number): Triple {
  const trimmedLine = rawLine.trim();
  if (trimmedLine.length === 0) {
    throw new Error(`Empty line at line ${lineIndex + 1}`);
  }
  const tokens = trimmedLine.split(/\s+/);
  if (tokens.length !== 3) {
    throw new Error(`Expected 3 integers on line ${lineIndex + 1}, got ${tokens.length}`);
  }
  return Object.freeze([
    parseSideToken(tokens[0]!, lineIndex),
    parseSideToken(tokens[1]!, lineIndex),
    parseSideToken(tokens[2]!, lineIndex),
  ] as const);
}

/** Parses whitespace-separated 3-column positive integer rows into frozen triples. */
export function parseSideRows(raw: string): readonly Triple[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Triangle input must not be empty');
  }
  const rawLines = trimmed.split(/\r?\n/);
  const rows: Triple[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    rows.push(parseSingleRow(rawLines[i]!, i));
  }
  return Object.freeze(rows);
}
