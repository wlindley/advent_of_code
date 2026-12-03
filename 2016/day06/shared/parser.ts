const SIGNAL_LINE_PATTERN = /^[a-z]+$/;

/** Validates non-empty equal-width lowercase ASCII signal lines and returns the column width. */
export function validateSignalLines(lines: readonly string[]): number {
  if (lines.length === 0) {
    throw new Error('Signal lines must not be empty');
  }
  const width = lines[0]!.length;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    if (!SIGNAL_LINE_PATTERN.test(line)) {
      throw new Error(`Invalid signal line at line ${i + 1}: expected lowercase ASCII letters`);
    }
    if (line.length !== width) {
      throw new Error(`Mismatched line width at line ${i + 1}: expected ${width}, got ${line.length}`);
    }
  }
  return width;
}

/** Parses and validates newline-separated equal-width lowercase signal lines into a frozen array. */
export function parseSignalLines(rawInput: string): readonly string[] {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    throw new Error('Signal input must not be empty');
  }
  const rawLines = trimmed.split(/\r?\n/);
  const lines: string[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i]!.trim();
    if (line.length === 0) {
      throw new Error(`Empty line at line ${i + 1}`);
    }
    lines.push(line);
  }
  validateSignalLines(lines);
  return Object.freeze(lines);
}
