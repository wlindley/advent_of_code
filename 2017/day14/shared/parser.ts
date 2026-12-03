import type { DiskKey } from './types';

/** Trims outer whitespace and validates a single non-empty disk key without internal whitespace. */
export function parseDiskKey(raw: string): DiskKey {
  const key = raw.trim();
  if (key.length === 0) {
    throw new Error('Disk key input cannot be empty');
  }
  if (/\s/.test(key)) {
    throw new Error('Disk key input cannot contain internal whitespace');
  }
  return Object.freeze({ key });
}
