import { describe, expect, it } from 'vitest';
import {
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  EXAMPLE_POLYMER_INPUT,
  OPTIMIZE_POLYMER_POLICY,
  PolymerChain,
  PolymerSolver,
  REACT_POLYMER_POLICY,
  findShortestPolymerAfterRemoval,
  parsePolymerChain,
  reactPolymer,
  reactPolymerBytes,
  tracePolymerOptimization,
  tracePolymerReaction,
} from './index';

function naiveReduceString(input: string): string {
  let chars = input;
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i + 1 < chars.length; i += 1) {
      const a = chars.charCodeAt(i);
      const b = chars.charCodeAt(i + 1);
      if ((a ^ b) === 32) {
        chars = chars.slice(0, i) + chars.slice(i + 2);
        changed = true;
        break;
      }
    }
  }
  return chars;
}

function naiveStripAndReduce(input: string, lowerChar: string): number {
  const upperChar = lowerChar.toUpperCase();
  let stripped = '';
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;
    if (ch !== lowerChar && ch !== upperChar) stripped += ch;
  }
  return naiveReduceString(stripped).length;
}

function makeSeededPolymer(seed: number, length: number): string {
  let state = seed >>> 0;
  let out = '';
  for (let i = 0; i < length; i += 1) {
    state = (1664525 * state + 1013904223) >>> 0;
    const letter = (state >>> 16) % 6;
    const isUpper = ((state >>> 24) & 1) === 1;
    out += String.fromCharCode((isUpper ? 65 : 97) + letter);
  }
  return out;
}

describe('2018 Day 5 shared polymer domain', () => {
  it('parses valid polymers and preserves unit access and defensive copies', () => {
    const chain = parsePolymerChain(`  ${EXAMPLE_POLYMER_INPUT}\n`);
    expect(chain.length).toBe(16);
    expect(chain.toString()).toBe(EXAMPLE_POLYMER_INPUT);
    expect(chain.unitAt(0)).toBe('d');
    expect(chain.unitAt(3)).toBe('A');

    const copy = chain.copyBytes();
    copy[0] = 90;
    expect(chain.unitAt(0)).toBe('d');
    expect(EXAMPLE_PART1_ANSWER).toBe('10');
    expect(EXAMPLE_PART2_ANSWER).toBe('4');
  });

  it('rejects invalid raw inputs, invalid chain bytes, and out-of-range indices', () => {
    expect(() => parsePolymerChain('   \n  ')).toThrow(RangeError);
    expect(() => parsePolymerChain('ab1CD')).toThrow(SyntaxError);
    expect(() => parsePolymerChain('ab CD')).toThrow(SyntaxError);
    expect(() => parsePolymerChain('ab-CD')).toThrow(SyntaxError);

    expect(() => new PolymerChain(new Uint8Array([64]))).toThrow(RangeError);
    expect(() => new PolymerChain(new Uint8Array([91]))).toThrow(RangeError);
    expect(() => new PolymerChain(new Uint8Array([96]))).toThrow(RangeError);
    expect(() => new PolymerChain(new Uint8Array([123]))).toThrow(RangeError);

    const chain = parsePolymerChain('aB');
    expect(() => chain.unitAt(-1)).toThrow(RangeError);
    expect(() => chain.unitAt(2)).toThrow(RangeError);
    expect(() => chain.unitAt(0.5)).toThrow(RangeError);
  });

  it('solves all official Part 1 examples accurately', () => {
    expect(reactPolymer(parsePolymerChain('aA')).toString()).toBe('');
    expect(reactPolymer(parsePolymerChain('abBA')).toString()).toBe('');
    expect(reactPolymer(parsePolymerChain('abAB')).toString()).toBe('abAB');
    expect(reactPolymer(parsePolymerChain('aabAAB')).toString()).toBe('aabAAB');

    const example = parsePolymerChain(EXAMPLE_POLYMER_INPUT);
    const reduced = reactPolymer(example);
    expect(reduced.toString()).toBe('dabCBAcaDA');
    expect(reduced.length).toBe(10);
  });

  it('solves the official Part 2 example and checks individual unit trials', () => {
    const example = parsePolymerChain(EXAMPLE_POLYMER_INPUT);
    const result = findShortestPolymerAfterRemoval(example);
    expect(result.bestUnitType).toBe('c');
    expect(result.bestLength).toBe(4);
    expect(result.trials).toHaveLength(26);
    expect(result.trials[0]).toEqual({ unitType: 'a', reactedLength: 6 });
    expect(result.trials[1]).toEqual({ unitType: 'b', reactedLength: 8 });
    expect(result.trials[2]).toEqual({ unitType: 'c', reactedLength: 4 });
    expect(result.trials[3]).toEqual({ unitType: 'd', reactedLength: 6 });
    expect(result.trials[4]).toEqual({ unitType: 'e', reactedLength: 10 });
  });

  it('matches a naive iterative-splice oracle across 15 seeded random polymers', () => {
    for (let seed = 1; seed <= 15; seed += 1) {
      const raw = makeSeededPolymer(seed * 97 + 13, 45);
      const chain = parsePolymerChain(raw);
      expect(reactPolymer(chain).toString()).toBe(naiveReduceString(raw));

      const opt = findShortestPolymerAfterRemoval(chain);
      let expectedBest = Number.POSITIVE_INFINITY;
      for (let c = 0; c < 26; c += 1) {
        const ch = String.fromCharCode(97 + c);
        const len = naiveStripAndReduce(raw, ch);
        expect(reactPolymerBytes(chain.copyBytes(), 97 + c).length).toBe(len);
        expect(opt.trials[c]!.reactedLength).toBe(len);
        if (len < expectedBest) expectedBest = len;
      }
      expect(opt.bestLength).toBe(expectedBest);
    }
  });

  it('traces reaction and optimization within maxSteps and validates maxSteps', () => {
    const longChain = parsePolymerChain('abBA'.repeat(10));
    expect(() => tracePolymerReaction(longChain, 0)).toThrow(RangeError);
    expect(() => tracePolymerOptimization(longChain, -2)).toThrow(RangeError);

    const reactFrames = tracePolymerReaction(longChain, 5);
    expect(reactFrames).toHaveLength(5);
    expect(reactFrames[0]!.scannedUnits).toBe(0);
    expect(reactFrames[4]!.scannedUnits).toBe(40);
    expect(reactFrames[4]!.stackLength).toBe(0);
    expect(reactFrames[4]!.reactionCount).toBe(20);

    const tailChain = parsePolymerChain('abcdefghijklmnopqrstuvwxyzABCD');
    const fullReact = tracePolymerReaction(tailChain, 80);
    expect(fullReact[fullReact.length - 1]!.tailPreview).toBe('ghijklmnopqrstuvwxyzABCD');

    const oneReact = tracePolymerReaction(tailChain, 1);
    expect(oneReact).toHaveLength(1);
    expect(oneReact[0]!.scannedUnits).toBe(30);

    const optFrames = tracePolymerOptimization(parsePolymerChain(EXAMPLE_POLYMER_INPUT), 80);
    expect(optFrames).toHaveLength(27);
    expect(optFrames[0]!.bestUnitType).toBeNull();
    expect(optFrames[0]!.bestLength).toBeNull();
    expect(optFrames[26]!.bestUnitType).toBe('c');
    expect(optFrames[26]!.bestLength).toBe(4);

    const boundedOpt = tracePolymerOptimization(parsePolymerChain(EXAMPLE_POLYMER_INPUT), 1);
    expect(boundedOpt).toHaveLength(1);
    expect(boundedOpt[0]!.trials).toHaveLength(26);
  });

  it('exposes Part 1 and Part 2 policies via PolymerSolver', () => {
    const part1 = new PolymerSolver(REACT_POLYMER_POLICY);
    const part2 = new PolymerSolver(OPTIMIZE_POLYMER_POLICY);
    const chain = part1.parse(EXAMPLE_POLYMER_INPUT);

    expect(part1.policyLabel).toBe('Alchemical Reduction');
    expect(part1.solve(chain)).toBe(10);
    expect(part1.trace(chain).at(-1)?.stackLength).toBe(10);
    expect(part1.trace(chain, { maxSteps: 4 })).toHaveLength(4);

    expect(part2.policyLabel).toBe('Optimal Unit Removal');
    expect(part2.solve(chain)).toBe(4);
    expect(part2.trace(chain).at(-1)?.bestLength).toBe(4);
    expect(part2.trace(chain, { maxSteps: 3 })).toHaveLength(3);
  });
});
