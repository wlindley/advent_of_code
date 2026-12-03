/** Parses whitespace-separated non-negative integer memory bank counts into a frozen array. */
export function parseMemoryBanks(raw: string): readonly number[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Input must contain at least one memory bank');
  }
  const banks: number[] = [];
  for (const token of trimmed.split(/\s+/)) {
    if (!/^\d+$/.test(token)) {
      throw new Error(`Invalid memory bank value: "${token}"`);
    }
    const value = Number(token);
    if (!Number.isSafeInteger(value)) {
      throw new RangeError(`Memory bank value exceeds safe integer range: "${token}"`);
    }
    banks.push(value);
  }
  return Object.freeze(banks);
}
