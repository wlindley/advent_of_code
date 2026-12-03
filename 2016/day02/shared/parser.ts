import type { MoveDir } from './types';

const LINE_PATTERN = /^[UDLR]+$/;

function parseSingleLine(rawLine: string, lineIndex: number): readonly MoveDir[] {
  const line = rawLine.trim();
  if (line.length === 0) {
    throw new Error(`Empty line at line ${lineIndex + 1}`);
  }
  if (!LINE_PATTERN.test(line)) {
    throw new Error(`Invalid move character on line ${lineIndex + 1}`);
  }
  const moves: MoveDir[] = [];
  for (let i = 0; i < line.length; i += 1) {
    moves.push(line[i] as MoveDir);
  }
  return Object.freeze(moves);
}

/** Parses newline-separated `U`/`D`/`L`/`R` instruction lines into frozen arrays. */
export function parseKeypadLines(raw: string): readonly (readonly MoveDir[])[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Keypad input must not be empty');
  }
  const rawLines = trimmed.split(/\r?\n/);
  const parsed: (readonly MoveDir[])[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    parsed.push(parseSingleLine(rawLines[i]!, i));
  }
  return Object.freeze(parsed);
}
