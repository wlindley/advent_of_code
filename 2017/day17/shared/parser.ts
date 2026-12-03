import type { SpinlockInput } from './types';

/** Parses a positive integer Spinlock step size from raw puzzle input. */
export function parseSpinlockStep(raw: string): SpinlockInput {
  const trimmed = raw.trim();
  if (!/^[0-9]+$/.test(trimmed)) {
    throw new Error(`Spinlock step size must be a positive integer, got "${trimmed}"`);
  }
  const stepSize = Number(trimmed);
  if (!Number.isSafeInteger(stepSize) || stepSize < 1) {
    throw new RangeError(`Spinlock step size must be a safe positive integer, got ${trimmed}`);
  }
  return Object.freeze({ stepSize });
}
