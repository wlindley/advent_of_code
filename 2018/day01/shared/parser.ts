import { FrequencyDrift } from './types';

const SIGNED_INT_PATTERN = /^[+-]?\d+$/;

function parseDeltaToken(token: string): number {
  if (!SIGNED_INT_PATTERN.test(token)) {
    throw new SyntaxError(`Invalid frequency delta token: "${token}"`);
  }
  const value = Number(token);
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Frequency delta out of safe integer range: "${token}"`);
  }
  return value + 0;
}

/** Parses newline- or comma-separated signed integer deltas into a FrequencyDrift. */
export function parseFrequencyDrift(raw: string): FrequencyDrift {
  const parts = raw.split(/[\r\n,]+/);
  const deltas: number[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const trimmed = parts[i]!.trim();
    if (trimmed.length > 0) {
      deltas.push(parseDeltaToken(trimmed));
    }
  }
  if (deltas.length === 0) {
    throw new RangeError('Frequency drift input cannot be empty');
  }
  return new FrequencyDrift(deltas);
}
