import { MAX_SALT_LENGTH } from './types';

/** Parses and validates a non-empty printable ASCII salt string without internal whitespace. */
export function parseSalt(rawInput: string): string {
  const salt = rawInput.trim();
  if (salt.length === 0) {
    throw new Error('Salt input cannot be empty');
  }
  if (/\s/.test(salt)) {
    throw new Error('Salt input must not contain internal whitespace');
  }
  for (let i = 0; i < salt.length; i += 1) {
    const code = salt.charCodeAt(i);
    if (code < 0x21 || code > 0x7e) {
      throw new Error(`Salt input must contain only printable ASCII characters, got code ${code}`);
    }
  }
  if (salt.length > MAX_SALT_LENGTH) {
    throw new Error(`Salt length ${salt.length} exceeds maximum ${MAX_SALT_LENGTH}`);
  }
  return salt;
}
