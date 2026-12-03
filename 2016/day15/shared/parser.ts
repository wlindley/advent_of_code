import type { DiscSpec } from './types';

const DISC_LINE_RE = /^Disc #(\d+) has (\d+) positions; at time=0, it is at position (\d+)\.$/;

function parseDiscLine(line: string, expectedId: number): DiscSpec {
  const match = DISC_LINE_RE.exec(line);
  if (match === null) {
    throw new Error(`Malformed disc line #${expectedId}: "${line}"`);
  }
  const id = Number(match[1]);
  const positions = Number(match[2]);
  const startPosition = Number(match[3]);
  if (id !== expectedId) {
    throw new Error(`Expected sequential Disc #${expectedId}, got Disc #${id}`);
  }
  if (!Number.isSafeInteger(positions) || positions < 1) {
    throw new Error(`Disc #${id} must have at least 1 position, got ${positions}`);
  }
  if (startPosition >= positions) {
    throw new Error(`Disc #${id} start position ${startPosition} must be in [0, ${positions - 1}]`);
  }
  return Object.freeze({ id, positions, startPosition });
}

/** Parses AoC 2016 Day 15 disc configuration lines into frozen sequential DiscSpec entries. */
export function parseDiscs(rawInput: string): readonly DiscSpec[] {
  const trimmed = rawInput.replace(/\r\n/g, '\n').trim();
  if (trimmed.length === 0) {
    throw new Error('Disc input cannot be empty');
  }
  const lines = trimmed.split('\n');
  const discs: DiscSpec[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!.trim();
    if (line.length === 0) {
      throw new Error(`Inner blank line at line ${i + 1}`);
    }
    discs.push(parseDiscLine(line, i + 1));
  }
  return Object.freeze(discs);
}
