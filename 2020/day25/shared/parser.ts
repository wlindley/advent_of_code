import { HandshakeKeys } from './types';

function parsePublicKeyLine(line: string, label: string): number {
  if (!/^\d+$/.test(line)) {
    throw new RangeError(`${label} must be a non-negative integer, got "${line}"`);
  }
  return Number(line);
}

/** Parses two newline-separated RFID public keys (card, then door). */
export function parseHandshakeKeys(raw: string): HandshakeKeys {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length !== 2) {
    throw new RangeError(`Expected exactly 2 public key lines, got ${lines.length}`);
  }
  return new HandshakeKeys(
    parsePublicKeyLine(lines[0]!, 'cardPublicKey'),
    parsePublicKeyLine(lines[1]!, 'doorPublicKey'),
  );
}
