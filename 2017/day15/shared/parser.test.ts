import { describe, expect, it } from 'vitest';
import { parseGeneratorSeeds } from './parser';
import { GEN_MODULUS } from './types';

describe('parseGeneratorSeeds', () => {
  it('parses standard Generator A then B lines into frozen seeds', () => {
    const seeds = parseGeneratorSeeds('Generator A starts with 65\nGenerator B starts with 8921\n');
    expect(seeds).toEqual({ startA: 65, startB: 8921 });
    expect(Object.isFrozen(seeds)).toBe(true);
  });

  it('parses Generator B before Generator A with CRLF and surrounding whitespace', () => {
    const seeds = parseGeneratorSeeds('  Generator B starts with 8921\r\n  Generator A starts with 65  \r\n');
    expect(seeds).toEqual({ startA: 65, startB: 8921 });
  });

  it('rejects empty or wrong line counts', () => {
    expect(() => parseGeneratorSeeds('')).toThrow();
    expect(() => parseGeneratorSeeds('Generator A starts with 65')).toThrow();
    expect(() =>
      parseGeneratorSeeds('Generator A starts with 65\nGenerator B starts with 8921\nGenerator A starts with 1'),
    ).toThrow();
  });

  it('rejects malformed seed lines and duplicate generator labels', () => {
    expect(() => parseGeneratorSeeds('Generator C starts with 65\nGenerator B starts with 8921')).toThrow();
    expect(() => parseGeneratorSeeds('Generator A starts with -5\nGenerator B starts with 8921')).toThrow();
    expect(() => parseGeneratorSeeds('Generator A starts with 65\nGenerator A starts with 8921')).toThrow();
    expect(() => parseGeneratorSeeds('Generator B starts with 65\nGenerator B starts with 8921')).toThrow();
  });

  it('rejects non-positive, >= GEN_MODULUS, or non-safe integer seeds', () => {
    expect(() => parseGeneratorSeeds('Generator A starts with 0\nGenerator B starts with 8921')).toThrow(RangeError);
    expect(() =>
      parseGeneratorSeeds(`Generator A starts with 65\nGenerator B starts with ${GEN_MODULUS}`),
    ).toThrow(RangeError);
    expect(() =>
      parseGeneratorSeeds('Generator A starts with 99999999999999999999\nGenerator B starts with 8921'),
    ).toThrow(RangeError);
  });
});
