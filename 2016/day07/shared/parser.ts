import type { IpSegment, Ipv7Address } from './types';

function parseSegments(line: string, lineNumber: number): readonly IpSegment[] {
  const segments: IpSegment[] = [];
  let inHypernet = false;
  let buffer = '';

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (ch === '[') {
      if (inHypernet) throw new Error(`Nested '[' at line ${lineNumber}`);
      if (buffer.length > 0) segments.push(Object.freeze({ kind: 'supernet', text: buffer }));
      buffer = '';
      inHypernet = true;
    } else if (ch === ']') {
      if (!inHypernet) throw new Error(`Unmatched ']' at line ${lineNumber}`);
      if (buffer.length === 0) throw new Error(`Empty hypernet '[]' at line ${lineNumber}`);
      segments.push(Object.freeze({ kind: 'hypernet', text: buffer }));
      buffer = '';
      inHypernet = false;
    } else if (ch >= 'a' && ch <= 'z') {
      buffer += ch;
    } else {
      throw new Error(`Invalid character '${ch}' at line ${lineNumber}`);
    }
  }

  if (inHypernet) throw new Error(`Unmatched '[' at line ${lineNumber}`);
  if (buffer.length > 0) segments.push(Object.freeze({ kind: 'supernet', text: buffer }));
  return Object.freeze(segments);
}

/** Parses and validates a single IPv7 address line into a frozen segment snapshot. */
export function parseIpv7Address(rawLine: string, lineNumber: number): Ipv7Address {
  const line = rawLine.trim();
  if (line.length === 0) {
    throw new Error(`Empty IPv7 address at line ${lineNumber}`);
  }
  return Object.freeze({
    raw: line,
    segments: parseSegments(line, lineNumber),
  });
}

/** Parses newline-separated IPv7 addresses into a frozen array of frozen snapshots. */
export function parseIpv7Addresses(rawInput: string): readonly Ipv7Address[] {
  if (rawInput.trim().length === 0) {
    throw new Error('IPv7 input must not be empty');
  }
  const rawLines = rawInput.trim().split(/\r?\n/);
  const addresses: Ipv7Address[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    addresses.push(parseIpv7Address(rawLines[i]!, i + 1));
  }
  return Object.freeze(addresses);
}
