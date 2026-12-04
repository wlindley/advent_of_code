const BINARY_SEED_PATTERN = /^[01]+$/;

/** Parses and validates a raw AoC 2016 Day 16 binary seed string. */
export function parseSeed(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    throw new Error('Input must contain a non-empty binary seed');
  }
  if (!BINARY_SEED_PATTERN.test(trimmed)) {
    throw new Error(`Seed must contain only '0' and '1' characters, got "${trimmed}"`);
  }
  return trimmed;
}
