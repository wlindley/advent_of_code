/** Parses newline-separated positive integer package weights into a frozen array. */
export function parsePackageWeights(raw: string): readonly number[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Package weight input must not be empty.');
  }
  const lines = trimmed.split(/\r?\n/);
  const weights: number[] = [];
  let total = 0;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!/^\d+$/.test(line)) {
      throw new Error(`Invalid package weight line: "${rawLine}"`);
    }
    const value = Number(line);
    if (value <= 0 || !Number.isSafeInteger(value)) {
      throw new Error(`Package weight must be a positive safe integer, got "${line}"`);
    }
    total += value;
    if (!Number.isSafeInteger(total)) {
      throw new RangeError('Total package weight exceeds safe integer precision.');
    }
    weights.push(value);
  }
  return Object.freeze(weights);
}

/** Computes exact BigInt product (quantum entanglement) of a package weight list. */
export function computeQuantumEntanglement(weights: readonly number[]): bigint {
  let product = 1n;
  for (const weight of weights) {
    product *= BigInt(weight);
  }
  return product;
}
