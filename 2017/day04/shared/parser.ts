const WORD_PATTERN = /^[a-z]+$/;

/** Parses raw newline-delimited passphrases into frozen lowercase-word lists. */
export function parsePassphrases(raw: string): readonly (readonly string[])[] {
  const phrases: (readonly string[])[] = [];
  const lines = raw.replace(/\r/g, '').split('\n');
  for (let lineIdx = 0; lineIdx < lines.length; lineIdx += 1) {
    const trimmed = lines[lineIdx]!.trim();
    if (trimmed.length === 0) continue;
    const words = trimmed.split(/\s+/);
    for (const word of words) {
      if (!WORD_PATTERN.test(word)) {
        throw new Error(`Invalid passphrase word "${word}" on line ${lineIdx + 1}`);
      }
    }
    phrases.push(Object.freeze(words));
  }
  if (phrases.length === 0) {
    throw new Error('Passphrase input must not be empty');
  }
  return Object.freeze(phrases);
}
