import type { JosephusInput } from './types';

const POSITIVE_DIGITS = /^\d+$/;

/** Parses and validates a single positive safe integer Elf count `N >= 1`. */
export function parseElfCount(raw: string): JosephusInput {
  const trimmed = raw.trim();
  if (!POSITIVE_DIGITS.test(trimmed)) {
    throw new Error('Elf count must be a non-empty positive integer');
  }
  const elfCount = Number(trimmed);
  if (!Number.isSafeInteger(elfCount) || elfCount < 1) {
    throw new RangeError(`Elf count must be a positive safe integer >= 1, got "${trimmed}"`);
  }
  return Object.freeze({ elfCount });
}
