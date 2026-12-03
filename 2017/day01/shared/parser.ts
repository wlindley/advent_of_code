/** Parses raw puzzle input into an immutable circular list of single decimal digits. */
export function parseDigitRing(raw: string): readonly number[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Captcha input must not be empty');
  }
  if (!/^[0-9]+$/.test(trimmed)) {
    throw new Error('Captcha input must contain only ASCII digits 0-9');
  }
  const digits: number[] = new Array<number>(trimmed.length);
  for (let i = 0; i < trimmed.length; i += 1) {
    digits[i] = trimmed.charCodeAt(i) - 48;
  }
  return Object.freeze(digits);
}
