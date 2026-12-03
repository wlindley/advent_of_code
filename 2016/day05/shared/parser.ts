import { MAX_DOOR_ID_LENGTH } from './types';

function assertPrintableAscii(doorId: string): void {
  for (let i = 0; i < doorId.length; i += 1) {
    const code = doorId.charCodeAt(i);
    if (code < 0x21 || code > 0x7e) {
      throw new Error(
        `Door ID must contain only printable ASCII characters (0x21..0x7e), found code ${code} at index ${i}`,
      );
    }
  }
}

/** Parses and validates a trimmed printable ASCII Door ID string (1..40 chars, no whitespace). */
export function parseDoorId(rawInput: string): string {
  const doorId = rawInput.trim();
  if (doorId.length === 0) {
    throw new Error('Door ID must not be empty');
  }
  if (/\s/.test(doorId)) {
    throw new Error('Door ID must not contain internal whitespace');
  }
  if (doorId.length > MAX_DOOR_ID_LENGTH) {
    throw new Error(
      `Door ID length ${doorId.length} exceeds single-block limit of ${MAX_DOOR_ID_LENGTH} characters`,
    );
  }
  assertPrintableAscii(doorId);
  return doorId;
}
