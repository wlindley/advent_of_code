import type { AdventCoinInput } from './types';

const MAX_KEY_LENGTH = 40;
const PRINTABLE_ASCII_RE = /^[\x21-\x7e]+$/;

/** Parses and validates a single-line printable ASCII secret key for single-block MD5 mining. */
export function parseSecretKey(raw: string): AdventCoinInput {
  const secretKey = raw.trim();
  if (secretKey.length === 0) {
    throw new Error('Secret key must not be empty');
  }
  if (secretKey.length > MAX_KEY_LENGTH) {
    throw new Error(`Secret key length ${secretKey.length} exceeds single-block limit of ${MAX_KEY_LENGTH}`);
  }
  if (!PRINTABLE_ASCII_RE.test(secretKey)) {
    throw new Error('Secret key must be a single line of printable non-whitespace ASCII characters');
  }
  return Object.freeze({ secretKey });
}
