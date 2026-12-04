/** Parses and validates a non-empty printable ASCII passcode without internal whitespace. */
export function parsePasscode(rawInput: string): string {
  const passcode = rawInput.trim();
  if (passcode.length === 0) {
    throw new Error('Passcode input cannot be empty');
  }
  if (/\s/.test(passcode)) {
    throw new Error('Passcode input must not contain internal whitespace');
  }
  for (let i = 0; i < passcode.length; i += 1) {
    const code = passcode.charCodeAt(i);
    if (code < 0x21 || code > 0x7e) {
      throw new Error(`Passcode input must contain only printable ASCII characters, got code ${code}`);
    }
  }
  return passcode;
}
