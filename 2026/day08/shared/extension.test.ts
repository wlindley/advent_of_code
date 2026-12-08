import { describe, expect, it } from 'vitest';
import {
  extractPasswordWindow,
  MAX_PASSWORD_LENGTH,
  REVERSE_SLICE_RULE,
  tracePositionToSeed,
} from './extension';
import { parseWordPassSpec } from './parser';

const EXAMPLE_INPUT = [
  'Seed: abcde',
  'Password start: 60',
  'Password length: 8',
].join('\n');

const EXPECTED_71_CHARS =
  'abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc';

function extendForwardBruteForce(seed: string, minLength: number): string {
  let s = seed;
  for (let step = 1; s.length < minLength; step += 1) {
    const chunk = s.slice(step - 1, step - 1 + step);
    s += chunk.split('').reverse().join('');
  }
  return s;
}

function makePrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('2026 day08 shared extension engine', () => {
  it('reproduces every character of the official 11-step extension and extracts dceacbed', () => {
    const spec = parseWordPassSpec(EXAMPLE_INPUT);
    expect(extractPasswordWindow(spec, REVERSE_SLICE_RULE)).toBe('dceacbed');
    for (let pos = 1; pos <= EXPECTED_71_CHARS.length; pos += 1) {
      const lineage = tracePositionToSeed('abcde', BigInt(pos), REVERSE_SLICE_RULE);
      expect(lineage.char).toBe(EXPECTED_71_CHARS[pos - 1]);
    }
  });

  it('matches an independent brute-force forward extender across 1..2000 and 25 seeded seeds', () => {
    const longAbcde = extendForwardBruteForce('abcde', 2000);
    for (let pos = 1; pos <= 2000; pos += 1) {
      expect(tracePositionToSeed('abcde', BigInt(pos), REVERSE_SLICE_RULE).char).toBe(
        longAbcde[pos - 1],
      );
    }

    for (let s = 1; s <= 25; s += 1) {
      const rand = makePrng(s);
      const len = 2 + Math.floor(rand() * 13);
      let seed = '';
      for (let i = 0; i < len; i += 1) {
        seed += String.fromCharCode(97 + Math.floor(rand() * 26));
      }
      const extended = extendForwardBruteForce(seed, 600);
      for (let pos = 1; pos <= 600; pos += 17) {
        expect(tracePositionToSeed(seed, BigInt(pos), REVERSE_SLICE_RULE).char).toBe(
          extended[pos - 1],
        );
      }
    }
  });

  it('traces 10^25 positions in O(log log p) hops while preserving exact band invariants', () => {
    const lineage = tracePositionToSeed('abcdefgh', 10n ** 25n, REVERSE_SLICE_RULE);
    expect(Object.isFrozen(lineage)).toBe(true);
    expect(Object.isFrozen(lineage.hops)).toBe(true);
    expect(lineage.hops.length).toBeLessThan(12);
    for (const hop of lineage.hops) {
      expect(Object.isFrozen(hop)).toBe(true);
      expect(hop.pos).toBeGreaterThanOrEqual(hop.bandStart);
      expect(hop.pos).toBeLessThanOrEqual(hop.bandEnd);
      expect(hop.parentPos).toBeGreaterThanOrEqual(hop.sourceStart);
      expect(hop.parentPos).toBeLessThanOrEqual(hop.sourceEnd);
      expect(hop.parentPos).toBeLessThan(hop.pos);
    }
    expect('abcdefgh'[lineage.seedIndex]).toBe(lineage.char);
  });

  it('rejects out-of-range positions, short seeds, and oversized extraction windows', () => {
    expect(() => REVERSE_SLICE_RULE.backstep(5n, 5n)).toThrow(/exceed seed length/i);
    expect(() => tracePositionToSeed('a', 1n, REVERSE_SLICE_RULE)).toThrow(/at least 2/i);
    expect(() => tracePositionToSeed('ab', 0n, REVERSE_SLICE_RULE)).toThrow(/at least 1/i);
    expect(() =>
      extractPasswordWindow(
        { seed: 'ab', passwordStart: 1n, passwordLength: MAX_PASSWORD_LENGTH + 1n },
        REVERSE_SLICE_RULE,
      ),
    ).toThrow(/exceeds maximum/i);
  });
});
