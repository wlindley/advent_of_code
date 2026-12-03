/** Parses a single non-negative integer grid serial number from raw puzzle input. */
export function parseGridSerialNumber(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new SyntaxError('Grid serial number input must not be empty');
  }
  if (/^-\d+$/.test(trimmed)) {
    throw new RangeError(`Grid serial number must be non-negative, got ${trimmed}`);
  }
  if (!/^\d+$/.test(trimmed)) {
    throw new SyntaxError(`Expected a single non-negative integer, got "${trimmed}"`);
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Grid serial number exceeds safe integer range: ${trimmed}`);
  }
  return value;
}
