import type { NiceStringInput } from './types';

const LOWERCASE_ASCII_RE = /^[a-z]+$/;

/** Parses newline-delimited lowercase ASCII strings into a frozen NiceStringInput. */
export function parseCandidateStrings(raw: string): NiceStringInput {
  const rawLines = raw.split(/\r?\n/);
  const lines: string[] = [];

  for (let i = 0; i < rawLines.length; i += 1) {
    const trimmed = rawLines[i]!.trim();
    if (trimmed.length === 0) continue;

    if (!LOWERCASE_ASCII_RE.test(trimmed)) {
      throw new Error(`Invalid candidate string on line ${i + 1}: "${trimmed}"`);
    }
    lines.push(trimmed);
  }

  if (lines.length === 0) {
    throw new Error('Candidate string input must contain at least one non-empty line');
  }

  return Object.freeze({ lines: Object.freeze(lines) });
}
