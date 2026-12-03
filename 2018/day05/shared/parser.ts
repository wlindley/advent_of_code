import { PolymerChain } from './types';

const ASCII_LETTERS_PATTERN = /^[A-Za-z]+$/;

/** Parses a trimmed single-line ASCII polymer string into a `PolymerChain`. */
export function parsePolymerChain(raw: string): PolymerChain {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new RangeError('Polymer input must not be empty');
  }
  if (!ASCII_LETTERS_PATTERN.test(trimmed)) {
    throw new SyntaxError('Polymer input must contain only ASCII letters A-Z and a-z');
  }
  const bytes = new Uint8Array(trimmed.length);
  for (let i = 0; i < trimmed.length; i += 1) {
    bytes[i] = trimmed.charCodeAt(i);
  }
  return new PolymerChain(bytes);
}
