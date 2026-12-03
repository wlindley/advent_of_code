import type { ParsedMarker } from './types';

const MARKER_BODY_PATTERN = /^(\d+)x(\d+)$/;

function parsePositiveInt(raw: string, label: string, openIndex: number): number {
  const value = Number(raw);
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} out of safe integer range at index ${openIndex}: ${raw}`);
  }
  if (value < 1) {
    throw new RangeError(`${label} must be >= 1 at index ${openIndex}, got ${value}`);
  }
  return value;
}

/** Strips all whitespace from the compressed stream and rejects empty input. */
export function parseCompressedStream(rawInput: string): string {
  const cleaned = rawInput.replace(/\s+/g, '');
  if (cleaned.length === 0) {
    throw new Error('Compressed input stream must not be empty');
  }
  return cleaned;
}

/** Parses and validates a `(<length>x<repeat>)` marker starting at `openIndex` inside `[openIndex, rangeEnd)`. */
export function parseMarkerAt(stream: string, openIndex: number, rangeEnd: number): ParsedMarker {
  const closeIndex = stream.indexOf(')', openIndex + 1);
  if (closeIndex === -1 || closeIndex >= rangeEnd) {
    throw new Error(`Unclosed marker starting at index ${openIndex}`);
  }

  const body = stream.slice(openIndex + 1, closeIndex);
  const match = MARKER_BODY_PATTERN.exec(body);
  if (match === null) {
    throw new Error(`Malformed marker syntax at index ${openIndex}: (${body})`);
  }

  const spanLength = parsePositiveInt(match[1]!, 'marker length', openIndex);
  const repeatCount = parsePositiveInt(match[2]!, 'marker repeat', openIndex);
  const tokenEnd = closeIndex + 1;
  const payloadEnd = tokenEnd + spanLength;

  if (payloadEnd > rangeEnd) {
    throw new Error(
      `Marker (${body}) at index ${openIndex} exceeds remaining range (${rangeEnd - tokenEnd} < ${spanLength})`,
    );
  }

  return Object.freeze({ spanLength, repeatCount, tokenEnd, payloadEnd });
}
