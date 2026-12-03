import { describe, expect, it } from 'vitest';
import { parseCompressedStream, parseMarkerAt } from './parser';

describe('2016 Day 9 compressed stream parser', () => {
  it('strips all whitespace from raw input and preserves compressed tokens', () => {
    const cleaned = parseCompressedStream('  X (8x2)\n\t(3x3) ABC\r\nY  ');
    expect(cleaned).toBe('X(8x2)(3x3)ABCY');
  });

  it('rejects an empty or whitespace-only stream', () => {
    expect(() => parseCompressedStream('')).toThrow(Error);
    expect(() => parseCompressedStream(' \n\t\r ')).toThrow(Error);
  });

  it('parses a valid marker within [openIndex, rangeEnd) into frozen bounds', () => {
    const stream = 'A(3x12)BCDE';
    const marker = parseMarkerAt(stream, 1, stream.length);
    expect(marker).toEqual({
      spanLength: 3,
      repeatCount: 12,
      tokenEnd: 7,
      payloadEnd: 10,
    });
    expect(Object.isFrozen(marker)).toBe(true);
  });

  it('rejects an unclosed opening parenthesis or closing parenthesis past rangeEnd', () => {
    expect(() => parseMarkerAt('A(3x2BCD', 1, 8)).toThrow(/Unclosed marker/);
    expect(() => parseMarkerAt('A(3x2)BCD', 1, 5)).toThrow(/Unclosed marker/);
  });

  it('rejects malformed marker syntax (non-numeric, missing x, negative, extra parts)', () => {
    expect(() => parseMarkerAt('(abc)', 0, 5)).toThrow(/Malformed marker/);
    expect(() => parseMarkerAt('(3*2)AB', 0, 7)).toThrow(/Malformed marker/);
    expect(() => parseMarkerAt('(-1x2)AB', 0, 8)).toThrow(/Malformed marker/);
    expect(() => parseMarkerAt('(1x2x3)AB', 0, 9)).toThrow(/Malformed marker/);
  });

  it('rejects zero or unsafe-integer marker length or repeat count', () => {
    expect(() => parseMarkerAt('(0x3)ABC', 0, 8)).toThrow(/must be >= 1/);
    expect(() => parseMarkerAt('(2x0)AB', 0, 7)).toThrow(/must be >= 1/);
    expect(() => parseMarkerAt('(99999999999999999x1)A', 0, 22)).toThrow(/safe integer/);
  });

  it('rejects markers whose span length exceeds remaining characters in [start, end)', () => {
    expect(() => parseMarkerAt('X(5x2)ABC', 1, 9)).toThrow(/exceeds remaining range/);
    expect(() => parseMarkerAt('X(3x2)ABCD', 1, 8)).toThrow(/exceeds remaining range/);
  });
});
