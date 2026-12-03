/** Parses a positive safe integer target square from puzzle input. */
export function parseSpiralTarget(raw: string): number {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new Error(`Expected positive integer target, got "${trimmed}"`);
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError(`Spiral target must be a safe integer >= 1, got ${trimmed}`);
  }
  return value;
}
