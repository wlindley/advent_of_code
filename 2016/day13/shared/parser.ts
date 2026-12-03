/** Parses and validates the puzzle's non-negative safe integer favorite number. */
export function parseFavoriteNumber(rawInput: string): number {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    throw new Error('Favorite number input cannot be empty');
  }
  if (!/^\d+$/.test(trimmed)) {
    throw new Error(`Favorite number must be a non-negative integer, got "${trimmed}"`);
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) {
    throw new Error(`Favorite number must be a safe integer, got "${trimmed}"`);
  }
  return value;
}
